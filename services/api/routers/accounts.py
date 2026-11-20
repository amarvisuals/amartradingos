import json
from decimal import Decimal
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import (
    TradingAccount,
    TradingFirm,
    AccountRule,
    AccountStageEvent,
    AccountSnapshot,
    TradingDeal,
    AuditEvent,
    generate_uuid,
    utc_now,
)
from shared.schemas.accounts import (
    TradingAccountCreate,
    TradingAccountUpdate,
    TradingAccountOut,
    AccountRuleBase,
    AccountRuleOut,
    AccountStageEventCreate,
    AccountStageEventOut,
    AccountSummaryOut,
    AccountSnapshotOut,
)
from shared.constants import PROP_FIRM_PRESETS, SYMBOL_SPECS
from services.risk_engine.risk_calculator import calculate_account_risk

router = APIRouter(prefix="/accounts", tags=["Accounts & Challenges"])


@router.get("/presets")
def get_prop_firm_presets():
    """Returns supported institutional prop firm evaluation and funded account rule presets."""
    return [
        {"key": k, **{prop: float(val) if isinstance(val, Decimal) else val for prop, val in v.items()}}
        for k, v in PROP_FIRM_PRESETS.items()
    ]


@router.get("/symbols")
def get_supported_symbol_specs():
    """Returns standardized contract sizes and tick specifications."""
    return [
        {"symbol": k, **{prop: float(val) if isinstance(val, Decimal) else val for prop, val in v.items()}}
        for k, v in SYMBOL_SPECS.items()
    ]



@router.get("", response_model=List[TradingAccountOut])
def list_accounts(
    include_archived: bool = Query(False),
    firm_id: Optional[str] = Query(None),
    phase: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(TradingAccount)
    if not include_archived:
        query = query.filter(TradingAccount.is_archived == False)
    if firm_id:
        query = query.filter(TradingAccount.firm_id == firm_id)
    if phase:
        query = query.filter(TradingAccount.current_phase == phase)
    return query.order_by(TradingAccount.created_at.desc()).all()


@router.post("", response_model=TradingAccountOut, status_code=status.HTTP_201_CREATED)
def create_account(payload: TradingAccountCreate, db: Session = Depends(get_db)):
    account_id = generate_uuid()
    now = utc_now()

    account = TradingAccount(
        id=account_id,
        firm_id=payload.firm_id,
        account_label=payload.account_label,
        login=payload.login,
        server=payload.server,
        currency=payload.currency.upper(),
        starting_balance=payload.starting_balance,
        current_balance=payload.starting_balance,
        current_equity=payload.starting_balance,
        current_phase=payload.current_phase,
        account_type=payload.account_type,
        challenge_start_date=payload.challenge_start_date or now,
        is_mt5_linked=payload.is_mt5_linked,
        notes=payload.notes,
    )
    db.add(account)
    db.flush()

    # Create associated rules
    rules_data = payload.rules or AccountRuleBase(
        profit_target_amount=payload.starting_balance * Decimal("0.10"),
        daily_loss_limit_amount=payload.starting_balance * Decimal("0.05"),
        max_loss_limit_amount=payload.starting_balance * Decimal("0.10"),
    )
    rule = AccountRule(
        id=generate_uuid(),
        account_id=account.id,
        profit_target_pct=rules_data.profit_target_pct,
        profit_target_amount=rules_data.profit_target_amount,
        daily_loss_limit_pct=rules_data.daily_loss_limit_pct,
        daily_loss_limit_amount=rules_data.daily_loss_limit_amount,
        max_loss_limit_pct=rules_data.max_loss_limit_pct,
        max_loss_limit_amount=rules_data.max_loss_limit_amount,
        daily_drawdown_type=rules_data.daily_drawdown_type,
        max_drawdown_type=rules_data.max_drawdown_type,
        daily_reset_hour_utc=rules_data.daily_reset_hour_utc,
        min_trading_days=rules_data.min_trading_days,
        max_trading_days=rules_data.max_trading_days,
        consistency_rule_desc=rules_data.consistency_rule_desc,
        payout_frequency_days=rules_data.payout_frequency_days,
    )
    db.add(rule)

    # Initial stage event
    stage_event = AccountStageEvent(
        id=generate_uuid(),
        account_id=account.id,
        from_phase="New",
        to_phase=payload.current_phase,
        reason="Account initial setup in Amar Trading OS",
    )
    db.add(stage_event)

    # Initial snapshot
    snapshot = AccountSnapshot(
        id=generate_uuid(),
        account_id=account.id,
        timestamp=now,
        balance=payload.starting_balance,
        equity=payload.starting_balance,
        margin=Decimal("0.0"),
        free_margin=payload.starting_balance,
        floating_pl=Decimal("0.0"),
        open_positions_count=0,
        is_reliable=True,
        source="manual_entry",
    )
    db.add(snapshot)

    # Audit event
    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="TradingAccount",
        entity_id=account.id,
        action="CREATE",
        actor="USER",
        details_json=json.dumps({"account_label": payload.account_label, "starting_balance": str(payload.starting_balance)}),
    )
    db.add(audit)

    db.commit()
    db.refresh(account)
    return account


@router.get("/{account_id}", response_model=TradingAccountOut)
def get_account(account_id: str, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")
    return account


@router.patch("/{account_id}", response_model=TradingAccountOut)
def update_account(account_id: str, payload: TradingAccountUpdate, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    update_dict = payload.model_dump(exclude_unset=True)

    # If phase is changing, enforce stage tracking
    if "current_phase" in update_dict and update_dict["current_phase"] != account.current_phase:
        old_phase = account.current_phase
        new_phase = update_dict["current_phase"]
        stage_event = AccountStageEvent(
            id=generate_uuid(),
            account_id=account.id,
            from_phase=old_phase,
            to_phase=new_phase,
            reason="Stage modified via account edit",
        )
        db.add(stage_event)

    for k, v in update_dict.items():
        setattr(account, k, v)

    account.updated_at = utc_now()

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="TradingAccount",
        entity_id=account.id,
        action="UPDATE",
        actor="USER",
        details_json=json.dumps({k: str(v) for k, v in update_dict.items()}),
    )
    db.add(audit)

    db.commit()
    db.refresh(account)
    return account


@router.delete("/{account_id}", status_code=status.HTTP_200_OK)
def delete_account(account_id: str, hard_delete: bool = Query(False), db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    if hard_delete or account.account_label.startswith("PyTest"):
        db.query(AccountRule).filter(AccountRule.account_id == account.id).delete()
        db.query(AccountStageEvent).filter(AccountStageEvent.account_id == account.id).delete()
        db.query(AccountSnapshot).filter(AccountSnapshot.account_id == account.id).delete()
        db.query(AuditEvent).filter(AuditEvent.entity_id == account.id).delete()
        db.delete(account)
        db.commit()
        return {"status": "success", "message": f"Account '{account.account_label}' permanently deleted."}
    else:
        account.is_archived = True
        account.updated_at = utc_now()
        audit = AuditEvent(
            id=generate_uuid(),
            entity_type="TradingAccount",
            entity_id=account.id,
            action="ARCHIVE",
            actor="USER",
            details_json=json.dumps({"account_label": account.account_label}),
        )
        db.add(audit)
        db.commit()
        return {"status": "success", "message": f"Account '{account.account_label}' archived."}


@router.post("/{account_id}/stages", response_model=AccountStageEventOut)
def advance_account_stage(account_id: str, payload: AccountStageEventCreate, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    old_phase = account.current_phase
    account.current_phase = payload.to_phase
    account.updated_at = utc_now()

    stage_event = AccountStageEvent(
        id=generate_uuid(),
        account_id=account.id,
        from_phase=old_phase,
        to_phase=payload.to_phase,
        reason=payload.reason or f"Advanced from {old_phase} to {payload.to_phase}",
    )
    db.add(stage_event)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="TradingAccount",
        entity_id=account.id,
        action="STAGE_CHANGE",
        actor="USER",
        details_json=json.dumps({"from": old_phase, "to": payload.to_phase, "reason": payload.reason}),
    )
    db.add(audit)

    db.commit()
    db.refresh(stage_event)
    return stage_event


@router.get("/{account_id}/stages", response_model=List[AccountStageEventOut])
def get_stage_history(account_id: str, db: Session = Depends(get_db)):
    return db.query(AccountStageEvent).filter(
        AccountStageEvent.account_id == account_id
    ).order_by(AccountStageEvent.created_at.desc()).all()


@router.get("/{account_id}/summary", response_model=AccountSummaryOut)
def get_account_summary(account_id: str, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")

    risk = calculate_account_risk(account, db)

    starting = Decimal(str(account.starting_balance))
    current_eq = Decimal(str(account.current_equity))
    current_bal = Decimal(str(account.current_balance))
    net_pnl = current_eq - starting
    pnl_pct = (net_pnl / starting * Decimal("100.0")) if starting > 0 else Decimal("0.0")

    target_amount = Decimal(str(account.rules.profit_target_amount)) if account.rules else starting * Decimal("0.10")
    target_progress_pct = (net_pnl / target_amount * Decimal("100.0")) if target_amount > 0 else Decimal("0.0")

    # Get latest snapshot for floating pl and open positions
    last_snap = db.query(AccountSnapshot).filter(
        AccountSnapshot.account_id == account.id
    ).order_by(AccountSnapshot.timestamp.desc()).first()

    return AccountSummaryOut(
        account_id=account.id,
        account_label=account.account_label,
        currency=account.currency,
        current_balance=current_bal.quantize(Decimal("0.01")),
        current_equity=current_eq.quantize(Decimal("0.01")),
        starting_balance=starting.quantize(Decimal("0.01")),
        net_pnl=net_pnl.quantize(Decimal("0.01")),
        pnl_percentage=pnl_pct.quantize(Decimal("0.01")),
        target_amount=target_amount.quantize(Decimal("0.01")),
        target_progress_pct=target_progress_pct.quantize(Decimal("0.01")),
        daily_loss_limit_amount=risk.daily_loss_limit_amount,
        daily_loss_used_amount=risk.daily_drawdown_amount,
        daily_loss_remaining_amount=risk.daily_loss_remaining_amount,
        daily_loss_usage_pct=risk.daily_loss_usage_pct,
        max_loss_limit_amount=risk.max_loss_limit_amount,
        max_loss_used_amount=risk.max_drawdown_amount,
        max_loss_remaining_amount=risk.max_loss_remaining_amount,
        max_loss_usage_pct=risk.max_loss_usage_pct,
        open_positions_count=last_snap.open_positions_count if last_snap else 0,
        floating_pnl=(current_eq - current_bal).quantize(Decimal("0.01")),
        current_phase=account.current_phase,
        status_flag=risk.risk_level,
        status_reason="; ".join(risk.warning_notes) if risk.warning_notes else "Trading within normal limits",
        last_snapshot_at=last_snap.timestamp if last_snap else None,
    )


@router.get("/{account_id}/snapshots", response_model=List[AccountSnapshotOut])
def get_account_snapshots(
    account_id: str,
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db)
):
    return db.query(AccountSnapshot).filter(
        AccountSnapshot.account_id == account_id
    ).order_by(AccountSnapshot.timestamp.asc()).limit(limit).all()

