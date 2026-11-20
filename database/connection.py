from datetime import datetime, timezone
import os
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base
from services.api.config import get_settings

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))

settings = get_settings()

db_url = settings.DATABASE_URL
if db_url.startswith("sqlite:///."):
    rel_path = db_url.replace("sqlite:///.", "").lstrip("/\\")
    abs_db_path = os.path.join(PROJECT_ROOT, rel_path).replace("\\", "/")
    db_url = f"sqlite:///{abs_db_path}"

connect_args = {}
if db_url.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    db_url,
    connect_args=connect_args,
    pool_pre_ping=True,
    echo=False,
)

# Ensure foreign keys are enabled in SQLite
if db_url.startswith("sqlite"):
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def utc_now():
    return datetime.now(timezone.utc)

