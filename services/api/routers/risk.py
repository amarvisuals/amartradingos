from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import TradingAccount
from shared.schemas.risk import AccountRiskAnalysisOut
from services.risk_engine.risk_calculator import calculate_account_risk

router = APIRouter(prefix="/risk", tags=["Risk Guardian"])


@router.get("/accounts/{account_id}", response_model=AccountRiskAnalysisOut)
def get_account_risk(account_id: str, db: Session = Depends(get_db)):
    account = db.query(TradingAccount).filter(TradingAccount.id == account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found.")
    return calculate_account_risk(account, db)


@router.get("/overview", response_model=List[AccountRiskAnalysisOut])
def get_all_accounts_risk(db: Session = Depends(get_db)):
    accounts = db.query(TradingAccount).filter(TradingAccount.is_archived == False).all()
    results = []
    for acc in accounts:
        results.append(calculate_account_risk(acc, db))
    return results

