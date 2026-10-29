"""
Shared constants, prop firm rule presets, and symbol specifications for Amar Trading OS.
"""
from decimal import Decimal
from typing import Dict, Any


PROP_FIRM_PRESETS: Dict[str, Dict[str, Any]] = {
    "FTMO": {
        "name": "FTMO (2-Step Evaluation)",
        "profit_target_pct": Decimal("10.0"),
        "daily_loss_limit_pct": Decimal("5.0"),
        "max_loss_limit_pct": Decimal("10.0"),
        "daily_drawdown_type": "equity_based",
        "max_drawdown_type": "static",
        "daily_reset_hour_utc": 22,  # 00:00 CE(S)T
        "min_trading_days": 4,
        "max_trading_days": 0,  # Unlimited
        "payout_frequency_days": 14,
        "consistency_rule_desc": "Max 5% daily loss (equity-based, high of day or midnight balance), 10% max loss from initial balance.",
    },
    "FundedNext_Stellar": {
        "name": "FundedNext (Stellar 2-Step)",
        "profit_target_pct": Decimal("8.0"),
        "daily_loss_limit_pct": Decimal("5.0"),
        "max_loss_limit_pct": Decimal("10.0"),
        "daily_drawdown_type": "balance_based",
        "max_drawdown_type": "static",
        "daily_reset_hour_utc": 0,
        "min_trading_days": 5,
        "max_trading_days": 0,
        "payout_frequency_days": 14,
        "consistency_rule_desc": "Balance-based daily drawdown. 5% daily loss limit resets at 00:00 server time. 10% static max loss.",
    },
    "The5ers_HighStakes": {
        "name": "The 5%ers (High Stakes)",
        "profit_target_pct": Decimal("8.0"),
        "daily_loss_limit_pct": Decimal("5.0"),
        "max_loss_limit_pct": Decimal("10.0"),
        "daily_drawdown_type": "equity_based",
        "max_drawdown_type": "trailing_equity",
        "daily_reset_hour_utc": 0,
        "min_trading_days": 3,
        "max_trading_days": 0,
        "payout_frequency_days": 14,
        "consistency_rule_desc": "5% daily drawdown, 10% trailing relative drawdown locking at starting balance.",
    },
    "AlphaCapital": {
        "name": "Alpha Capital Group",
        "profit_target_pct": Decimal("8.0"),
        "daily_loss_limit_pct": Decimal("5.0"),
        "max_loss_limit_pct": Decimal("10.0"),
        "daily_drawdown_type": "balance_based",
        "max_drawdown_type": "static",
        "daily_reset_hour_utc": 0,
        "min_trading_days": 0,
        "max_trading_days": 0,
        "payout_frequency_days": 14,
        "consistency_rule_desc": "Zero minimum trading days. 5% daily balance loss, 10% static maximum drawdown.",
    },
    "Topstep_Combine": {
        "name": "Topstep (Trading Combine)",
        "profit_target_pct": Decimal("6.0"),
        "daily_loss_limit_pct": Decimal("4.0"),
        "max_loss_limit_pct": Decimal("6.0"),
        "daily_drawdown_type": "equity_based",
        "max_drawdown_type": "trailing_equity",
        "daily_reset_hour_utc": 21,  # 17:00 ET market close
        "min_trading_days": 2,
        "max_trading_days": 0,
        "payout_frequency_days": 14,
        "consistency_rule_desc": "End of day or intraday trailing max loss threshold with 50% consistency target rule.",
    },
    "Apex_Trader_Funding": {
        "name": "Apex Trader Funding",
        "profit_target_pct": Decimal("6.0"),
        "daily_loss_limit_pct": Decimal("0.0"),  # No daily stop limit in evaluations
        "max_loss_limit_pct": Decimal("5.0"),
        "daily_drawdown_type": "balance_based",
        "max_drawdown_type": "trailing_equity",
        "daily_reset_hour_utc": 21,
        "min_trading_days": 1,
        "max_trading_days": 0,
        "payout_frequency_days": 14,
        "consistency_rule_desc": "Intraday peak equity trailing drawdown threshold following open unrealized profits.",
    },
}


SYMBOL_SPECS: Dict[str, Dict[str, Any]] = {
    "XAUUSD": {
        "name": "Gold / US Dollar",
        "asset_class": "Metals",
        "contract_size": Decimal("100.0"),
        "point": Decimal("0.01"),
        "digits": 2,
        "pip_multiplier": Decimal("0.10"),
    },
    "EURUSD": {
        "name": "Euro / US Dollar",
        "asset_class": "Forex",
        "contract_size": Decimal("100000.0"),
        "point": Decimal("0.00001"),
        "digits": 5,
        "pip_multiplier": Decimal("0.0001"),
    },
    "GBPUSD": {
        "name": "British Pound / US Dollar",
        "asset_class": "Forex",
        "contract_size": Decimal("100000.0"),
        "point": Decimal("0.00001"),
        "digits": 5,
        "pip_multiplier": Decimal("0.0001"),
    },
    "USDJPY": {
        "name": "US Dollar / Japanese Yen",
        "asset_class": "Forex",
        "contract_size": Decimal("100000.0"),
        "point": Decimal("0.001"),
        "digits": 3,
        "pip_multiplier": Decimal("0.01"),
    },
    "US30": {
        "name": "Dow Jones Industrial Average",
        "asset_class": "Indices",
        "contract_size": Decimal("1.0"),
        "point": Decimal("1.0"),
        "digits": 1,
        "pip_multiplier": Decimal("1.0"),
    },
    "NAS100": {
        "name": "Nasdaq 100 Index",
        "asset_class": "Indices",
        "contract_size": Decimal("1.0"),
        "point": Decimal("0.1"),
        "digits": 2,
        "pip_multiplier": Decimal("1.0"),
    },
    "BTCUSD": {
        "name": "Bitcoin / US Dollar",
        "asset_class": "Crypto",
        "contract_size": Decimal("1.0"),
        "point": Decimal("0.01"),
        "digits": 2,
        "pip_multiplier": Decimal("1.0"),
    },
}


def get_symbol_spec(symbol: str) -> Dict[str, Any]:
    norm = symbol.upper().replace(".PRO", "").replace(".RAW", "").replace("+", "").replace("-", "")
    for k, spec in SYMBOL_SPECS.items():
        if k in norm:
            return spec
    # Fallback default
    return {
        "name": symbol,
        "asset_class": "Custom",
        "contract_size": Decimal("100.0"),
        "point": Decimal("0.01"),
        "digits": 2,
        "pip_multiplier": Decimal("0.10"),
    }

