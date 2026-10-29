from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.connection import get_db
from shared.schemas.mt5 import MT5StatusResponse, MT5SyncRequest, MT5SyncResponse
from services.mt5_connector.reader import get_terminal_status, sync_mt5_read_only

router = APIRouter(prefix="/mt5", tags=["MT5 Read-Only Connector"])


@router.get("/status", response_model=MT5StatusResponse)
def check_mt5_status():
    """
    Returns the real-time status of the local MetaTrader 5 terminal connection.
    Guaranteed read-only.
    """
    return get_terminal_status()


@router.post("/sync", response_model=MT5SyncResponse)
def sync_account(payload: MT5SyncRequest, db: Session = Depends(get_db)):
    """
    Initiates an idempotent read-only sync of snapshots and deal history
    from the connected MT5 terminal. Refuses if account identity does not match.
    """
    try:
        res = sync_mt5_read_only(
            account_id=payload.account_id,
            db=db,
            force_verify=payload.force_verify,
        )
        return res
    except PermissionError as pe:
        raise HTTPException(status_code=403, detail=str(pe))
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except RuntimeError as re:
        raise HTTPException(status_code=503, detail=str(re))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"MT5 sync failed: {str(e)}")

