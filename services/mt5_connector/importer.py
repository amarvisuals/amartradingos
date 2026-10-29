import csv
import io
import hashlib
import json
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from typing import List, Dict, Tuple, Optional, Any
from dateutil import parser as date_parser
from sqlalchemy.orm import Session
from database.models import (
    TradingAccount,
    TradingDeal,
    TradingPosition,
    BalanceLedgerEntry,
    ImportBatch,
    ImportRowError,
    AuditEvent,
    generate_uuid,
    utc_now,
)
from shared.schemas.imports import ImportRowPreview, ImportPreviewResponse, ImportCommitResponse


def calculate_sha256(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def parse_decimal(val: Any, default: Decimal = Decimal("0.0")) -> Decimal:
    if val is None:
        return default
    s = str(val).strip().replace(" ", "").replace("$", "").replace("€", "").replace("£", "")
    if not s or s == "-":
        return default
    # Handle European decimal comma if no period exists
    if "," in s and "." not in s:
        s = s.replace(",", ".")
    elif "," in s and "." in s:
        # e.g. 1,250.50 -> 1250.50
        s = s.replace(",", "")
    try:
        return Decimal(s)
    except (InvalidOperation, ValueError):
        return default


def parse_datetime(val: Any) -> Optional[datetime]:
    if not val:
        return None
    s = str(val).strip()
    try:
        dt = date_parser.parse(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    except Exception:
        return None


def inspect_mt5_csv(content: str, account: TradingAccount, db: Session, filename: str) -> ImportPreviewResponse:
    file_bytes = content.encode("utf-8")
    file_hash = calculate_sha256(file_bytes)

    lines = [line.strip() for line in content.splitlines() if line.strip()]
    if not lines:
        raise ValueError("The uploaded CSV file is empty.")

    detected_server = None
    detected_login = None
    header_index = -1
    delimiter = ","

    # Check top lines for delimiter and metadata
    for idx, line in enumerate(lines[:15]):
        line_lower = line.lower()
        if "account:" in line_lower or "login:" in line_lower:
            parts = line.split(":")
            if len(parts) > 1:
                detected_login = parts[1].strip().split()[0].replace(";", "").replace(",", "")
        if "server:" in line_lower or "company:" in line_lower:
            parts = line.split(":")
            if len(parts) > 1:
                detected_server = parts[1].strip().split()[0].replace(";", "").replace(",", "")

        # Check delimiter
        for candidate_delim in ["\t", ",", ";"]:
            if any(term in line_lower for term in ["deal", "ticket", "time", "order", "symbol", "profit"]):
                cols = [c.strip().lower() for c in line.split(candidate_delim)]
                if ("deal" in cols or "ticket" in cols or "order" in cols) and ("profit" in cols or "balance" in cols or "type" in cols):
                    header_index = idx
                    delimiter = candidate_delim
                    break
        if header_index != -1:
            break

    if header_index == -1:
        # Default fallback to line 0
        header_index = 0
        if "\t" in lines[0]:
            delimiter = "\t"
        elif ";" in lines[0]:
            delimiter = ";"

    reader = csv.reader(lines[header_index:], delimiter=delimiter)
    try:
        headers = [h.strip().lower() for h in next(reader)]
    except StopIteration:
        raise ValueError("Could not extract table headers from CSV file.")

    # Column index resolver
    def find_col(aliases: List[str]) -> int:
        for alias in aliases:
            for idx, h in enumerate(headers):
                if alias in h:
                    return idx
        return -1

    idx_deal = find_col(["deal", "ticket"])
    idx_order = find_col(["order"])
    idx_pos = find_col(["position", "pos"])
    idx_time = find_col(["time", "date"])
    idx_type = find_col(["type", "direction", "action"])
    idx_volume = find_col(["volume", "size", "lots"])
    idx_symbol = find_col(["symbol", "item"])
    idx_price = find_col(["price", "open price"])
    idx_comm = find_col(["commission", "comm"])
    idx_swap = find_col(["swap", "rollover"])
    idx_fee = find_col(["fee", "taxes"])
    idx_profit = find_col(["profit", "pnl"])
    idx_comment = find_col(["comment", "notes"])

    if idx_deal == -1 and idx_order != -1:
        idx_deal = idx_order

    existing_deal_tickets = {
        row[0] for row in db.query(TradingDeal.deal_ticket).filter(TradingDeal.account_id == account.id).all()
    }
    existing_ledger_tickets = set()
    for row in db.query(BalanceLedgerEntry.reason).filter(
        BalanceLedgerEntry.account_id == account.id,
        BalanceLedgerEntry.reason.like("MT5 balance operation #%")
    ).all():
        if "#" in row[0]:
            try:
                ticket_part = row[0].split("#")[1].split(" ")[0]
                existing_ledger_tickets.add(ticket_part)
            except Exception:
                pass
    existing_all_tickets = existing_deal_tickets.union(existing_ledger_tickets)

    sample_preview: List[ImportRowPreview] = []
    total_rows = 0
    valid_rows = 0
    duplicate_rows = 0
    rejected_rows = 0
    trading_deals_count = 0
    balance_operations_count = 0
    net_pnl = Decimal("0.0")
    net_deposit = Decimal("0.0")

    row_index = 0
    for row in reader:
        if not row or len(row) < 3:
            continue
        row_index += 1
        total_rows += 1

        deal_ticket = row[idx_deal].strip() if idx_deal != -1 and idx_deal < len(row) else f"ROW_{row_index}"
        time_str = row[idx_time].strip() if idx_time != -1 and idx_time < len(row) else ""
        deal_type = row[idx_type].strip().upper() if idx_type != -1 and idx_type < len(row) else "BUY"
        symbol = row[idx_symbol].strip().upper() if idx_symbol != -1 and idx_symbol < len(row) else None
        vol = parse_decimal(row[idx_volume]) if idx_volume != -1 and idx_volume < len(row) else Decimal("0.0")
        price = parse_decimal(row[idx_price]) if idx_price != -1 and idx_price < len(row) else Decimal("0.0")
        comm = parse_decimal(row[idx_comm]) if idx_comm != -1 and idx_comm < len(row) else Decimal("0.0")
        swap = parse_decimal(row[idx_swap]) if idx_swap != -1 and idx_swap < len(row) else Decimal("0.0")
        fee = parse_decimal(row[idx_fee]) if idx_fee != -1 and idx_fee < len(row) else Decimal("0.0")
        profit = parse_decimal(row[idx_profit]) if idx_profit != -1 and idx_profit < len(row) else Decimal("0.0")
        comment = row[idx_comment].strip() if idx_comment != -1 and idx_comment < len(row) else ""

        is_balance_op = deal_type in ["BALANCE", "CREDIT", "CHARGE", "CORRECTION", "BONUS"] or symbol in ["BALANCE", None, ""]
        is_dup = deal_ticket in existing_all_tickets
        is_valid = True
        val_error = None

        parsed_time = parse_datetime(time_str)
        if not parsed_time:
            is_valid = False
            val_error = f"Invalid timestamp format: '{time_str}'"
            rejected_rows += 1
        elif is_dup:
            duplicate_rows += 1
        else:
            valid_rows += 1
            if is_balance_op:
                balance_operations_count += 1
                net_deposit += profit
            else:
                trading_deals_count += 1
                net_pnl += (profit + comm + swap + fee)

        preview_row = ImportRowPreview(
            row_index=row_index,
            ticket=deal_ticket,
            time=time_str,
            deal_type=deal_type,
            volume=vol,
            symbol=symbol,
            price=price,
            commission=comm,
            swap=swap,
            profit=profit,
            comment=comment,
            is_valid=is_valid,
            is_duplicate=is_dup,
            is_balance_operation=is_balance_op,
            validation_error=val_error,
        )

        if len(sample_preview) < 50:
            sample_preview.append(preview_row)

    # Check account matching
    account_matched = True
    warning_message = None
    if detected_login and account.login:
        if detected_login != account.login:
            account_matched = False
            warning_message = (
                f"POTENTIAL ACCOUNT MISMATCH: CSV detected login {detected_login}, "
                f"but target account is configured as {account.login} ({account.account_label}). "
                "Explicit override confirmation is strictly required to proceed."
            )

    return ImportPreviewResponse(
        import_id=generate_uuid(),
        account_id=account.id,
        filename=filename,
        file_hash_sha256=file_hash,
        detected_server=detected_server,
        detected_login=detected_login,
        account_matched=account_matched,
        warning_message=warning_message,
        total_rows=total_rows,
        valid_rows=valid_rows,
        duplicate_rows=duplicate_rows,
        rejected_rows=rejected_rows,
        trading_deals_count=trading_deals_count,
        balance_operations_count=balance_operations_count,
        sample_preview=sample_preview,
        net_pnl_preview=net_pnl.quantize(Decimal("0.01")),
        net_deposit_preview=net_deposit.quantize(Decimal("0.01")),
    )


def commit_mt5_csv(
    content: str,
    account: TradingAccount,
    db: Session,
    filename: str,
    confirm_account_override: bool = False,
    notes: Optional[str] = None
) -> ImportCommitResponse:
    preview = inspect_mt5_csv(content, account, db, filename)
    if not preview.account_matched and not confirm_account_override:
        raise ValueError(
            "Import aborted: Account identity mismatch. You must explicitly confirm override to assign these records."
        )

    file_bytes = content.encode("utf-8")
    file_hash = preview.file_hash_sha256

    # Create ImportBatch record
    batch = ImportBatch(
        id=preview.import_id,
        account_id=account.id,
        filename=filename,
        file_hash_sha256=file_hash,
        detected_account_server=preview.detected_server,
        detected_account_login=preview.detected_login,
        total_rows=preview.total_rows,
        accepted_rows=preview.valid_rows,
        duplicate_rows=preview.duplicate_rows,
        rejected_rows=preview.rejected_rows,
        status="committed",
        summary=f"Parsed {preview.total_rows} rows: {preview.trading_deals_count} trading deals, {preview.balance_operations_count} balance ops, {preview.duplicate_rows} duplicates."
    )
    db.add(batch)
    db.flush()

    lines = [line.strip() for line in content.splitlines() if line.strip()]
    # Re-parse lines using same detected structure
    header_index = 0
    delimiter = ","
    for idx, line in enumerate(lines[:15]):
        line_lower = line.lower()
        for cand in ["\t", ",", ";"]:
            if any(term in line_lower for term in ["deal", "ticket", "order", "symbol"]):
                cols = [c.strip().lower() for c in line.split(cand)]
                if ("deal" in cols or "ticket" in cols or "order" in cols) and ("profit" in cols or "type" in cols):
                    header_index = idx
                    delimiter = cand
                    break
        if header_index != 0:
            break

    reader = csv.reader(lines[header_index:], delimiter=delimiter)
    headers = [h.strip().lower() for h in next(reader)]

    def find_col(aliases: List[str]) -> int:
        for alias in aliases:
            for idx, h in enumerate(headers):
                if alias in h:
                    return idx
        return -1

    idx_deal = find_col(["deal", "ticket"])
    idx_order = find_col(["order"])
    idx_pos = find_col(["position", "pos"])
    idx_time = find_col(["time", "date"])
    idx_type = find_col(["type", "direction", "action"])
    idx_entry = find_col(["entry", "in/out"])
    idx_volume = find_col(["volume", "size", "lots"])
    idx_symbol = find_col(["symbol", "item"])
    idx_price = find_col(["price", "open price"])
    idx_comm = find_col(["commission", "comm"])
    idx_swap = find_col(["swap", "rollover"])
    idx_fee = find_col(["fee", "taxes"])
    idx_profit = find_col(["profit", "pnl"])
    idx_comment = find_col(["comment", "notes"])

    if idx_deal == -1 and idx_order != -1:
        idx_deal = idx_order

    existing_deal_tickets = {
        row[0] for row in db.query(TradingDeal.deal_ticket).filter(TradingDeal.account_id == account.id).all()
    }
    existing_ledger_tickets = set()
    for row in db.query(BalanceLedgerEntry.reason).filter(
        BalanceLedgerEntry.account_id == account.id,
        BalanceLedgerEntry.reason.like("MT5 balance operation #%")
    ).all():
        if "#" in row[0]:
            try:
                ticket_part = row[0].split("#")[1].split(" ")[0]
                existing_ledger_tickets.add(ticket_part)
            except Exception:
                pass
    existing_all_tickets = existing_deal_tickets.union(existing_ledger_tickets)

    deals_to_insert: List[TradingDeal] = []
    ledger_to_insert: List[BalanceLedgerEntry] = []
    row_errors: List[ImportRowError] = []

    deals_by_position: Dict[str, List[Dict[str, Any]]] = {}

    row_index = 0
    for row in reader:
        if not row or len(row) < 3:
            continue
        row_index += 1

        deal_ticket = row[idx_deal].strip() if idx_deal != -1 and idx_deal < len(row) else f"ROW_{row_index}"
        if deal_ticket in existing_all_tickets:
            continue

        time_str = row[idx_time].strip() if idx_time != -1 and idx_time < len(row) else ""
        parsed_time = parse_datetime(time_str)
        if not parsed_time:
            row_errors.append(ImportRowError(
                id=generate_uuid(),
                batch_id=batch.id,
                row_index=row_index,
                raw_data=json.dumps(row[:10]),
                error_reason=f"Invalid timestamp format: '{time_str}'"
            ))
            continue

        deal_type = row[idx_type].strip().upper() if idx_type != -1 and idx_type < len(row) else "BUY"
        entry_type = row[idx_entry].strip().upper() if idx_entry != -1 and idx_entry < len(row) else "IN"
        symbol = row[idx_symbol].strip().upper() if idx_symbol != -1 and idx_symbol < len(row) else None
        order_ticket = row[idx_order].strip() if idx_order != -1 and idx_order < len(row) else None
        position_id = row[idx_pos].strip() if idx_pos != -1 and idx_pos < len(row) else None

        vol = parse_decimal(row[idx_volume]) if idx_volume != -1 and idx_volume < len(row) else Decimal("0.0")
        price = parse_decimal(row[idx_price]) if idx_price != -1 and idx_price < len(row) else Decimal("0.0")
        comm = parse_decimal(row[idx_comm]) if idx_comm != -1 and idx_comm < len(row) else Decimal("0.0")
        swap = parse_decimal(row[idx_swap]) if idx_swap != -1 and idx_swap < len(row) else Decimal("0.0")
        fee = parse_decimal(row[idx_fee]) if idx_fee != -1 and idx_fee < len(row) else Decimal("0.0")
        profit = parse_decimal(row[idx_profit]) if idx_profit != -1 and idx_profit < len(row) else Decimal("0.0")
        comment = row[idx_comment].strip() if idx_comment != -1 and idx_comment < len(row) else ""

        is_balance_op = deal_type in ["BALANCE", "CREDIT", "CHARGE", "CORRECTION", "BONUS"] or symbol in ["BALANCE", None, ""]

        if is_balance_op:
            ledger_entry = BalanceLedgerEntry(
                id=generate_uuid(),
                account_id=account.id,
                entry_type="DEPOSIT" if profit >= Decimal("0.0") else "WITHDRAWAL",
                amount=abs(profit),
                timestamp=parsed_time,
                reason=f"MT5 balance operation #{deal_ticket} ({comment or deal_type})",
                audit_id=batch.id
            )
            ledger_to_insert.append(ledger_entry)
        else:
            deal = TradingDeal(
                id=generate_uuid(),
                account_id=account.id,
                deal_ticket=deal_ticket,
                order_ticket=order_ticket,
                position_id=position_id,
                time=parsed_time,
                symbol=symbol or "UNKNOWN",
                deal_type=deal_type,
                entry_type=entry_type if entry_type in ["IN", "OUT", "INOUT"] else "IN",
                volume=vol,
                price=price,
                commission=comm,
                swap=swap,
                fee=fee,
                profit=profit,
                comment=comment,
                magic=0,
                source="mt5_import",
                import_batch_id=batch.id
            )
            deals_to_insert.append(deal)

            # Store for trade reconstruction
            pos_key = position_id or order_ticket or deal_ticket
            if pos_key not in deals_by_position:
                deals_by_position[pos_key] = []
            deals_by_position[pos_key].append({
                "deal_ticket": deal_ticket,
                "time": parsed_time,
                "deal_type": deal_type,
                "entry_type": entry_type,
                "symbol": symbol or "UNKNOWN",
                "volume": vol,
                "price": price,
                "comm": comm,
                "swap": swap,
                "fee": fee,
                "profit": profit,
                "comment": comment
            })

    if deals_to_insert:
        db.add_all(deals_to_insert)
    if ledger_to_insert:
        db.add_all(ledger_to_insert)
    if row_errors:
        db.add_all(row_errors)

    # Reconstruct positions
    reconstructed_count = 0
    for pos_key, p_deals in deals_by_position.items():
        # Check if position already exists in DB
        existing_pos = db.query(TradingPosition).filter(
            TradingPosition.account_id == account.id,
            TradingPosition.position_id == str(pos_key)
        ).first()

        if existing_pos:
            continue

        p_deals.sort(key=lambda x: x["time"])
        first_deal = p_deals[0]
        last_deal = p_deals[-1]

        total_vol = first_deal["volume"]
        direction = "BUY" if "BUY" in first_deal["deal_type"] else "SELL"
        open_price = first_deal["price"]
        close_price = last_deal["price"] if len(p_deals) > 1 else None
        close_time = last_deal["time"] if len(p_deals) > 1 else None
        status = "CLOSED" if len(p_deals) > 1 and last_deal["entry_type"] == "OUT" else "OPEN"

        total_comm = sum(d["comm"] for d in p_deals)
        total_swap = sum(d["swap"] for d in p_deals)
        total_fee = sum(d["fee"] for d in p_deals)
        gross_profit = sum(d["profit"] for d in p_deals)
        net_profit = gross_profit + total_comm + total_swap + total_fee

        reconstructed_pos = TradingPosition(
            id=generate_uuid(),
            account_id=account.id,
            position_id=str(pos_key),
            symbol=first_deal["symbol"],
            direction=direction,
            volume=total_vol,
            open_time=first_deal["time"],
            close_time=close_time,
            open_price=open_price,
            close_price=close_price,
            stop_loss=Decimal("0.0"),
            take_profit=Decimal("0.0"),
            total_commission=total_comm,
            total_swap=total_swap,
            gross_profit=gross_profit,
            net_profit=net_profit,
            tags="mt5_reconstructed",
            notes=first_deal["comment"],
            status=status,
            source="reconstructed"
        )
        db.add(reconstructed_pos)
        reconstructed_count += 1

    # Update account current_balance and current_equity safely
    net_pnl_change = sum(d.profit + d.commission + d.swap + d.fee for d in deals_to_insert)
    net_ledger_change = sum(
        l.amount if l.entry_type == "DEPOSIT" else -l.amount for l in ledger_to_insert
    )
    account.current_balance = Decimal(str(account.current_balance)) + net_pnl_change + net_ledger_change
    account.current_equity = account.current_balance

    # Create audit event
    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="ImportBatch",
        entity_id=batch.id,
        action="IMPORT_COMMIT",
        actor="IMPORT_WIZARD",
        details_json=json.dumps({
            "account_id": account.id,
            "filename": filename,
            "deals_inserted": len(deals_to_insert),
            "ledger_entries_inserted": len(ledger_to_insert),
            "reconstructed_positions": reconstructed_count,
            "net_pnl_change": str(net_pnl_change),
        }),
        timestamp=utc_now()
    )
    db.add(audit)

    db.commit()

    return ImportCommitResponse(
        import_id=batch.id,
        status="committed",
        deals_inserted=len(deals_to_insert),
        ledger_entries_inserted=len(ledger_to_insert),
        duplicate_deals_skipped=preview.duplicate_rows,
        reconstructed_positions_created=reconstructed_count,
        message=f"Successfully imported {len(deals_to_insert)} trading deals and {len(ledger_to_insert)} balance entries."
    )
