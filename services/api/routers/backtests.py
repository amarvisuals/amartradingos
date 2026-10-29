from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import Backtest
from shared.schemas.backtests import BacktestRunRequest, BacktestOut
from services.backtester.engine import run_strategy_backtest

router = APIRouter(prefix="/backtests", tags=["Strategy Lab & Backtesting"])


@router.post("/run", response_model=BacktestOut, status_code=status.HTTP_201_CREATED)
def execute_backtest(payload: BacktestRunRequest, db: Session = Depends(get_db)):
    try:
        backtest = run_strategy_backtest(payload, db)
        return backtest
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Backtest execution failed: {str(e)}")


@router.get("", response_model=List[BacktestOut])
def list_backtests(db: Session = Depends(get_db)):
    return db.query(Backtest).order_by(Backtest.created_at.desc()).all()


@router.get("/{backtest_id}", response_model=BacktestOut)
def get_backtest(backtest_id: str, db: Session = Depends(get_db)):
    bt = db.query(Backtest).filter(Backtest.id == backtest_id).first()
    if not bt:
        raise HTTPException(status_code=404, detail="Backtest record not found.")
    return bt

