from fastapi import APIRouter, Query, Body
from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel, Field

router = APIRouter(prefix="/tax", tags=["Indian Income Tax & Compliance"])


class TaxCalculationRequest(BaseModel):
    payout_usd: float = Field(default=200.0, description="Payout in USD received via Rise Works")
    usd_to_inr_rate: float = Field(default=84.50, description="Conversion rate from USD to INR")
    custom_gross_inr: Optional[float] = Field(default=None, description="Direct INR gross receipts if known")
    actual_expenses_inr: float = Field(default=58000.0, description="Total expenses (fees, VPS, internet, hardware)")
    other_income_inr: float = Field(default=0.0, description="Other annual income (salary, interest, etc.)")


def calculate_new_regime_tax(taxable_income: float) -> Dict[str, float]:
    """
    Computes tax under India's New Tax Regime (Section 115BAC) for FY 2024-25 / AY 2025-26.
    Slabs:
    0 - 3,00,000: 0%
    3,00,001 - 7,00,000: 5% (Note: Rebate u/s 87A makes tax NIL up to 7,00,000)
    7,00,001 - 10,00,000: 10%
    10,00,001 - 12,00,000: 15%
    12,00,001 - 15,00,000: 20%
    Above 15,00,000: 30%
    """
    tax = 0.0
    if taxable_income <= 300000:
        tax = 0.0
    elif taxable_income <= 700000:
        tax = (taxable_income - 300000) * 0.05
    elif taxable_income <= 1000000:
        tax = 20000 + (taxable_income - 700000) * 0.10
    elif taxable_income <= 1200000:
        tax = 20000 + 30000 + (taxable_income - 1000000) * 0.15
    elif taxable_income <= 1500000:
        tax = 20000 + 30000 + 30000 + (taxable_income - 1200000) * 0.20
    else:
        tax = 20000 + 30000 + 30000 + 60000 + (taxable_income - 1500000) * 0.30

    # Rebate u/s 87A: If total income <= 7,00,000, 100% tax rebate (NIL tax)
    rebate_87a = 0.0
    if taxable_income <= 700000:
        rebate_87a = tax
        tax = 0.0

    # Health & Education Cess: 4%
    cess = tax * 0.04
    total_tax = round(tax + cess, 2)

    return {
        "gross_tax_before_rebate": round(tax + rebate_87a, 2),
        "rebate_87a": round(rebate_87a, 2),
        "cess_4pct": round(cess, 2),
        "total_tax_payable": total_tax,
        "is_zero_tax": total_tax == 0,
    }


def calculate_old_regime_tax(taxable_income: float) -> Dict[str, float]:
    """
    Computes tax under Old Tax Regime (Standard slabs + Section 87A up to 5L).
    0 - 2,50,000: 0%
    2,50,001 - 5,00,000: 5%
    5,00,001 - 10,00,000: 20%
    Above 10,00,000: 30%
    """
    tax = 0.0
    if taxable_income <= 250000:
        tax = 0.0
    elif taxable_income <= 500000:
        tax = (taxable_income - 250000) * 0.05
    elif taxable_income <= 1000000:
        tax = 12500 + (taxable_income - 500000) * 0.20
    else:
        tax = 12500 + 100000 + (taxable_income - 1000000) * 0.30

    rebate_87a = 0.0
    if taxable_income <= 500000:
        rebate_87a = tax
        tax = 0.0

    cess = tax * 0.04
    total_tax = round(tax + cess, 2)

    return {
        "gross_tax_before_rebate": round(tax + rebate_87a, 2),
        "rebate_87a": round(rebate_87a, 2),
        "cess_4pct": round(cess, 2),
        "total_tax_payable": total_tax,
        "is_zero_tax": total_tax == 0,
    }


@router.get("/guide")
def get_tax_filing_guide():
    """
    Returns complete master legal and tax filing guide for Prop Firm traders receiving Rise Works payouts in India.
    """
    return {
        "status": "success",
        "title": "Indian Income Tax & Compliance Guide for Prop Firm Payouts (Rise Works to Bank)",
        "last_updated": "AY 2025-26 / FY 2024-25",
        "legal_characterization": {
            "head_of_income": "Profits and Gains of Business or Profession (PGBP)",
            "nature_of_income": "Export of Professional / Technical Consultancy Services (Foreign Inward Remittance)",
            "why_not_speculative_trading": (
                "You are an independent contractor trading on simulated/proprietary capital provided by a foreign firm. "
                "You do not own shares or derivatives on Indian exchanges (NSE/BSE), and your payouts are contractual performance bonuses/service fees paid via Rise Works."
            ),
            "applicable_itr_form": "ITR-4 (Sugam) for Presumptive Taxation or ITR-3 for Full Balance Sheet/P&L",
        },
        "business_codes": [
            {
                "code": "14005",
                "sub_category": "Financial Intermediation Services / Financial Consultancy",
                "recommendation": "Highly Recommended",
                "description": "Ideal classification for quantitative prop traders providing strategy execution and capital management services.",
            },
            {
                "code": "07002",
                "sub_category": "Software Development / IT & Technical Consultancy",
                "recommendation": "Alternative / Recommended if trading with automated bots/algorithms",
                "description": "Covers algorithmic quant bot development, automated trade signaling, and quantitative infrastructure.",
            },
            {
                "code": "20010",
                "sub_category": "Other Professional, Scientific and Technical Activities n.e.c.",
                "recommendation": "General fallback",
                "description": "Covers independent consulting contracts executed via international contractor platforms.",
            },
        ],
        "best_tax_saving_strategies": [
            {
                "strategy": "Section 44ADA (Presumptive Taxation for Professionals)",
                "rank": "Rank #1 (Maximum Legal Tax Discount & Zero Audit)",
                "how_it_works": (
                    "Declare only 50% of your gross Rise payouts as net profit. "
                    "The remaining 50% is treated by law as flat tax-free business expenditure without needing any receipts, accounting books, or CA audit."
                ),
                "eligibility_limit": "Gross receipts up to ₹75 Lakhs per financial year (since >95% payments are received digitally via bank transfer).",
                "zero_tax_threshold": "Under the New Tax Regime, you pay ZERO tax up to ₹14,00,000 (~$16,500) annual gross payout because 50% of ₹14L is ₹7L, which gets a 100% tax rebate under Section 87A!",
            },
            {
                "strategy": "Section 44AD (Presumptive Taxation for Businesses)",
                "rank": "Rank #2 (Ultra-Low Presumptive Rate for Digital Receipts)",
                "how_it_works": (
                    "Declare only 6% of your gross receipts as taxable profit (since 100% of Rise Works payouts arrive digitally in your bank account). "
                    "Applicable if classified as a proprietary trading consultancy enterprise."
                ),
                "eligibility_limit": "Gross turnover up to ₹3 Crores per year for digital payments.",
            },
            {
                "strategy": "Normal Business Expense Write-Offs (ITR-3)",
                "rank": "Rank #3 (Full Actual Deduction)",
                "how_it_works": "Deduct 100% of valid trading and business expenses from your total gross payout before computing tax.",
                "eligible_deductions": [
                    "Prop firm challenge & evaluation fees (e.g. $694 challenge fees already paid to NYS Markets)",
                    "Cloud VPS and Dedicated Server costs for running 24/5 bots (Hetzner, AWS, ForexVPS)",
                    "Internet broadband & Wi-Fi bills (100% business use for trade execution)",
                    "Hardware depreciation (Laptops, Monitors, Trading PC - up to 40% depreciation annually)",
                    "Software subscriptions (TradingView, charting platforms, Discord alpha subscriptions)",
                    "Home office electricity & dedicated study space expenses",
                    "Banking & FX remittance conversion charges deducted by Rise or your bank",
                ],
            },
        ],
        "gst_and_export_compliance": {
            "turnover_under_20_lakhs": "If your total annual payout is under ₹20,00,000 (~$23,600 USD), GST registration is NOT mandatory. You do not need to register for GST.",
            "turnover_above_20_lakhs": "GST registration is mandatory. However, because services are exported to foreign entities via Rise Works with inward remittance, you file an online Letter of Undertaking (LUT) on the GST portal (Form GST RFD-11). Under LUT, Export of Services has 0% GST (Zero-Rated). You pay ZERO GST!",
        },
        "diy_filing_steps": [
            {
                "step": 1,
                "title": "Calculate Gross Payout Receipts in INR",
                "action": "Download all Rise Works withdrawal invoices and your Indian bank statement. Sum all inward credit transactions for the financial year (April 1 to March 31).",
            },
            {
                "step": 2,
                "title": "Obtain Foreign Inward Remittance Proof (FIRC / FIRS)",
                "action": "Download the Inward Remittance Certificate or transaction advice from your receiving bank or Rise dashboard. Note RBI Purpose Code (usually P0802 or P0807).",
            },
            {
                "step": 3,
                "title": "Login to Income Tax e-Filing Portal",
                "action": "Navigate to https://eportal.incometax.gov.in using your PAN number and password.",
            },
            {
                "step": 4,
                "title": "Select Assessment Year & Form ITR-4 (Sugam)",
                "action": "Click on 'e-File' > 'Income Tax Returns' > 'File Income Tax Return'. Select the current Assessment Year and choose Form ITR-4 (Presumptive) for individual filing.",
            },
            {
                "step": 5,
                "title": "Fill Nature of Business & Presumptive Income (Section 44ADA)",
                "action": "Under Business Details, enter Business Name (e.g. 'Amar Quant Trading & Tech Services'), select Code 14005 (Financial Consultancy) or 07002 (Software/Technical). Under Gross Receipts, enter your total Rise INR payout. Under Presumptive Profit, enter 50% (or more) of the gross receipt.",
            },
            {
                "step": 6,
                "title": "Select New Tax Regime (Section 115BAC)",
                "action": "New Tax Regime is default and offers rebate u/s 87A up to ₹7,00,000 taxable income (resulting in ₹0 tax if your 50% profit is <= ₹7 Lakhs).",
            },
            {
                "step": 7,
                "title": "Verify and Submit with Aadhaar OTP",
                "action": "Review summary, verify TDS (if any), and e-verify instantly using Aadhaar OTP. Download the ITR-V acknowledgment receipt.",
            },
        ],
    }


@router.post("/calculate")
def calculate_tax(req: TaxCalculationRequest = Body(...)):
    """
    Calculates tax liability, deductions, and compares 44ADA vs 44AD vs Actual ITR-3
    under both New and Old Tax Regimes for payouts received from Rise Works to bank.
    """
    # 1. Compute Gross Receipts in INR
    if req.custom_gross_inr is not None and req.custom_gross_inr > 0:
        gross_inr = req.custom_gross_inr
    else:
        gross_inr = round(req.payout_usd * req.usd_to_inr_rate, 2)

    usd_amount = req.payout_usd if req.custom_gross_inr is None else round(req.custom_gross_inr / req.usd_to_inr_rate, 2)

    # 2. Scheme A: Section 44ADA (50% Presumptive Profit)
    ada_deemed_expenses = round(gross_inr * 0.50, 2)
    ada_taxable_profit = round(gross_inr * 0.50, 2) + req.other_income_inr
    ada_new_regime = calculate_new_regime_tax(ada_taxable_profit)
    ada_old_regime = calculate_old_regime_tax(ada_taxable_profit)

    # 3. Scheme B: Section 44AD (6% Presumptive Profit for Digital Receipts)
    ad_deemed_expenses = round(gross_inr * 0.94, 2)
    ad_taxable_profit = round(gross_inr * 0.06, 2) + req.other_income_inr
    ad_new_regime = calculate_new_regime_tax(ad_taxable_profit)
    ad_old_regime = calculate_old_regime_tax(ad_taxable_profit)

    # 4. Scheme C: Actual Expenses (ITR-3 Normal P&L)
    actual_taxable_profit = max(0.0, round(gross_inr - req.actual_expenses_inr, 2)) + req.other_income_inr
    actual_new_regime = calculate_new_regime_tax(actual_taxable_profit)
    actual_old_regime = calculate_old_regime_tax(actual_taxable_profit)

    # 5. Normal Tax (Without Any Deduction) for comparison
    no_deduction_new = calculate_new_regime_tax(gross_inr + req.other_income_inr)
    no_deduction_tax = no_deduction_new["total_tax_payable"]

    # Best recommendation
    methods = [
        {"name": "Section 44ADA (50% Presumptive Professional)", "tax": ada_new_regime["total_tax_payable"], "regime": "New Regime"},
        {"name": "Section 44AD (6% Presumptive Business)", "tax": ad_new_regime["total_tax_payable"], "regime": "New Regime"},
        {"name": "ITR-3 Actual Expenses Write-Off", "tax": actual_new_regime["total_tax_payable"], "regime": "New Regime"},
    ]
    best_method = min(methods, key=lambda x: x["tax"])

    tax_saved = max(0.0, round(no_deduction_tax - best_method["tax"], 2))

    return {
        "status": "success",
        "inputs": {
            "payout_usd": usd_amount,
            "usd_to_inr_rate": req.usd_to_inr_rate,
            "gross_receipts_inr": gross_inr,
            "actual_expenses_inr": req.actual_expenses_inr,
            "other_income_inr": req.other_income_inr,
        },
        "schemes": {
            "section_44ada": {
                "label": "Section 44ADA (Presumptive Professional)",
                "description": "50% deemed expense discount, zero books required",
                "deemed_expenses_inr": ada_deemed_expenses,
                "taxable_income_inr": ada_taxable_profit,
                "new_regime": ada_new_regime,
                "old_regime": ada_old_regime,
                "recommended_for": "Up to ₹75 Lakhs digital receipts. Maximum legal safety & easiest audit-free filing.",
            },
            "section_44ad": {
                "label": "Section 44AD (Presumptive Business 6%)",
                "description": "6% deemed profit for 100% digital bank transfers from Rise",
                "deemed_expenses_inr": ad_deemed_expenses,
                "taxable_income_inr": ad_taxable_profit,
                "new_regime": ad_new_regime,
                "old_regime": ad_old_regime,
                "recommended_for": "If filed under trading business / technical consulting enterprise.",
            },
            "actual_expenses_itr3": {
                "label": "Actual Expenses (ITR-3)",
                "description": "Deduct challenge fees ($694), VPS, internet, hardware",
                "deducted_expenses_inr": req.actual_expenses_inr,
                "taxable_income_inr": actual_taxable_profit,
                "new_regime": actual_new_regime,
                "old_regime": actual_old_regime,
                "recommended_for": "When actual expenses exceed 50% of gross payout.",
            },
        },
        "comparison_summary": {
            "no_deduction_tax_payable": no_deduction_tax,
            "best_tax_payable": best_method["tax"],
            "maximum_tax_saved_inr": tax_saved,
            "best_scheme_recommended": best_method["name"],
            "best_regime": best_method["regime"],
            "is_zero_tax_achievable": best_method["tax"] == 0,
        },
    }
