import io
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import TradingAccount, ImportBatch, ImportRowError
from shared.schemas.imports import (
    ImportPreviewResponse,
    ImportCommitRequest,
    ImportCommitResponse,
    ImportBatchOut,
)
from services.mt5_connector.importer import inspect_mt5_csv, commit_mt5_csv

router = APIRouter(prefix="/imports", tags=["MT5 CSV Import Wizard"])


@router.post("/mt5/preview", response_model=ImportPreviewResponse)
async def preview_mt5_csv(
    account_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Target account not found.")

    try:
        content_bytes = await file.read()
        content = content_bytes.decode("utf-8", errors="replace")
        preview = inspect_mt5_csv(content, account, db, filename=file.filename or "mt5_history.csv")
        return preview
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse MT5 CSV: {str(e)}")


@router.post("/mt5/commit", response_model=ImportCommitResponse)
async def commit_mt5_import(
    account_id: str = Form(...),
    confirm_override: bool = Form(False),
    notes: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Target account not found.")

    try:
        content_bytes = await file.read()
        content = content_bytes.decode("utf-8", errors="replace")
        result = commit_mt5_csv(
            content=content,
            account=account,
            db=db,
            filename=file.filename or "mt5_history.csv",
            confirm_account_override=confirm_override,
            notes=notes
        )
        return result
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Transaction rolled back due to error: {str(e)}")


@router.get("/batches", response_model=List[ImportBatchOut])
def list_import_batches(
    account_id: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(ImportBatch)
    if account_id:
        query = query.filter(ImportBatch.account_id == account_id)
    return query.order_by(ImportBatch.created_at.desc()).all()


@router.get("/batches/{batch_id}")
def get_batch_details(batch_id: str, db: Session = Depends(get_db)):
    batch = db.query(ImportBatch).filter(ImportBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Import batch not found.")
    errors = db.query(ImportRowError).filter(ImportRowError.batch_id == batch_id).all()
    return {
        "batch": {
            "id": batch.id,
            "filename": batch.filename,
            "file_hash_sha256": batch.file_hash_sha256,
            "total_rows": batch.total_rows,
            "accepted_rows": batch.accepted_rows,
            "duplicate_rows": batch.duplicate_rows,
            "rejected_rows": batch.rejected_rows,
            "summary": batch.summary,
            "created_at": batch.created_at,
        },
        "errors": [
            {
                "row_index": e.row_index,
                "error_reason": e.error_reason,
                "raw_data": e.raw_data,
            }
            for e in errors
        ]
    }

