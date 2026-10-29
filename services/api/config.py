import os
from typing import Optional
from pydantic_settings import BaseSettings
from pydantic import Field, field_validator


class Settings(BaseSettings):
    APP_NAME: str = "Amar Trading OS"
    ENVIRONMENT: str = "development"
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    FRONTEND_PORT: int = 3000

    # NON-NEGOTIABLE SAFETY CONTROLS
    MT5_ENABLED: bool = Field(default=False)
    MT5_READ_ONLY: bool = Field(default=True)
    LIVE_EXECUTION_ENABLED: bool = Field(default=False)

    DATABASE_URL: str = Field(default="sqlite:///./amar_trading_os.db")
    DEFAULT_TIMEZONE: str = "Asia/Kolkata"
    DEFAULT_CURRENCY: str = "USD"
    MT5_SYNC_INTERVAL_SECONDS: int = 60

    AI_ANALYST_ENABLED: bool = False
    AI_PROVIDER: str = "none"
    AI_API_KEY: Optional[str] = None

    BACKUP_DIR: str = "./backups"

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }

    @field_validator("LIVE_EXECUTION_ENABLED")
    @classmethod
    def validate_live_execution(cls, v: bool) -> bool:
        if v is not False:
            raise ValueError(
                "CRITICAL SAFETY VIOLATION: LIVE_EXECUTION_ENABLED must remain FALSE. "
                "Live order execution is permanently disabled in this release."
            )
        return v

    @field_validator("MT5_READ_ONLY")
    @classmethod
    def validate_mt5_read_only(cls, v: bool) -> bool:
        if v is not True:
            raise ValueError(
                "CRITICAL SAFETY VIOLATION: MT5_READ_ONLY must be TRUE. "
                "All broker mutating calls are prohibited."
            )
        return v


def get_settings() -> Settings:
    settings = Settings()
    # Secondary assertion to guarantee fail-closed
    assert not settings.LIVE_EXECUTION_ENABLED, "Live execution is prohibited."
    assert settings.MT5_READ_ONLY, "MT5 connector must be read-only."
    return settings

