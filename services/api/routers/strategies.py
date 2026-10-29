import json
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from database.connection import get_db
from database.models import (
    Strategy,
    StrategyVersion,
    BotAssignment,
    AuditEvent,
    generate_uuid,
    utc_now,
)
from shared.schemas.strategies import (
    StrategyCreate,
    StrategyOut,
    StrategyVersionOut,
    BotAssignmentCreate,
    BotAssignmentOut,
)

router = APIRouter(prefix="/strategies", tags=["Strategy Lab & Bot Tracking"])


@router.get("", response_model=List[StrategyOut])
def list_strategies(db: Session = Depends(get_db)):
    return db.query(Strategy).order_by(Strategy.created_at.desc()).all()


@router.post("", response_model=StrategyOut, status_code=status.HTTP_201_CREATED)
def create_strategy(payload: StrategyCreate, db: Session = Depends(get_db)):
    existing = db.query(Strategy).filter(Strategy.name == payload.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="A strategy with this name already exists.")

    strat_id = generate_uuid()
    strategy = Strategy(
        id=strat_id,
        name=payload.name,
        description=payload.description,
        current_version_number=1,
        is_active=True,
    )
    db.add(strategy)
    db.flush()

    initial_version = StrategyVersion(
        id=generate_uuid(),
        strategy_id=strategy.id,
        version_number=1,
        parameters_json=payload.parameters_json or "{}",
        entry_rules=payload.entry_rules,
        exit_rules=payload.exit_rules,
        risk_rules=payload.risk_rules,
        is_locked=False,
    )
    db.add(initial_version)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="Strategy",
        entity_id=strategy.id,
        action="CREATE_STRATEGY",
        actor="USER",
        details_json=json.dumps({"name": strategy.name, "version": 1}),
    )
    db.add(audit)

    db.commit()
    db.refresh(strategy)
    return strategy


@router.get("/{strategy_id}", response_model=StrategyOut)
def get_strategy(strategy_id: str, db: Session = Depends(get_db)):
    strategy = db.query(Strategy).filter(Strategy.id == strategy_id).first()
    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found.")
    return strategy


@router.post("/{strategy_id}/versions", response_model=StrategyVersionOut, status_code=status.HTTP_201_CREATED)
def create_new_version(
    strategy_id: str,
    parameters_json: str,
    entry_rules: Optional[str] = None,
    exit_rules: Optional[str] = None,
    risk_rules: Optional[str] = None,
    db: Session = Depends(get_db)
):
    strategy = db.query(Strategy).filter(Strategy.id == strategy_id).first()
    if not strategy:
        raise HTTPException(status_code=404, detail="Strategy not found.")

    new_ver_num = strategy.current_version_number + 1
    strategy.current_version_number = new_ver_num
    strategy.updated_at = utc_now()

    new_version = StrategyVersion(
        id=generate_uuid(),
        strategy_id=strategy.id,
        version_number=new_ver_num,
        parameters_json=parameters_json,
        entry_rules=entry_rules,
        exit_rules=exit_rules,
        risk_rules=risk_rules,
        is_locked=False,
    )
    db.add(new_version)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="StrategyVersion",
        entity_id=new_version.id,
        action="CREATE_STRATEGY_VERSION",
        actor="USER",
        details_json=json.dumps({"strategy": strategy.name, "version": new_ver_num}),
    )
    db.add(audit)

    db.commit()
    db.refresh(new_version)
    return new_version


@router.post("/assignments", response_model=BotAssignmentOut, status_code=status.HTTP_201_CREATED)
def assign_bot_metadata(payload: BotAssignmentCreate, db: Session = Depends(get_db)):
    """
    Metadata assignment only. Does NOT run live automation.
    """
    assignment = BotAssignment(
        id=generate_uuid(),
        account_id=payload.account_id,
        strategy_id=payload.strategy_id,
        label=payload.label,
        notes=payload.notes,
    )
    db.add(assignment)

    audit = AuditEvent(
        id=generate_uuid(),
        entity_type="BotAssignment",
        entity_id=assignment.id,
        action="CREATE_BOT_METADATA",
        actor="USER",
        details_json=json.dumps({"account_id": payload.account_id, "strategy_id": payload.strategy_id, "label": payload.label}),
    )
    db.add(audit)

    db.commit()
    db.refresh(assignment)
    return assignment

