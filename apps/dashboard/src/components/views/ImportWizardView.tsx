"use client";

import React, { useState, useEffect } from "react";
import {
  FileSpreadsheet,
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  RefreshCw,
  ArrowRight,
  ShieldAlert,
  Info,
} from "lucide-react";
import { TradingAccount, ImportPreviewResponse, ImportCommitResponse } from "@/types";
import { fetchApi } from "@/lib/api";
import { NavTab } from "../Sidebar";

interface ImportWizardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const ImportWizardView: React.FC<ImportWizardViewProps> = ({ onNavigate }) => {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null);
  const [commitResult, setCommitResult] = useState<ImportCommitResponse | null>(null);
  const [confirmOverride, setConfirmOverride] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<TradingAccount[]>("/accounts").then((accs) => {
      setAccounts(accs);
      if (accs.length > 0) {
        setSelectedAccount(accs[0].id);
      }
    });
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !selectedAccount) {
      setError("Please select both a target account and a valid CSV file.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("account_id", selectedAccount);
      formData.append("file", file);

      const res = await fetch("http://127.0.0.1:8000/api/v1/imports/mt5/preview", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.detail || "Preview failed");
      }

      const previewData: ImportPreviewResponse = await res.json();
      setPreview(previewData);
      setStep(2);
    } catch (err: any) {
      setError(err.message || "Failed to parse MT5 CSV");
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!file || !selectedAccount || !preview) return;

    if (!preview.account_matched && !confirmOverride) {
      setError("Account mismatch detected. You must explicitly confirm override to proceed.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const formData = new FormData();
      formData.append("account_id", selectedAccount);
      formData.append("confirm_override", confirmOverride ? "true" : "false");
      formData.append("file", file);

      const res = await fetch("http://127.0.0.1:8000/api/v1/imports/mt5/commit", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.detail || "Commit transaction failed");
      }

      const commitData: ImportCommitResponse = await res.json();
      setCommitResult(commitData);
      setStep(3);
    } catch (err: any) {
      setError(err.message || "Failed to commit import transaction");
    } finally {
      setLoading(false);
    }
  };

  const resetWizard = () => {
    setStep(1);
    setFile(null);
    setPreview(null);
    setCommitResult(null);
    setConfirmOverride(false);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-terminal-blue" />
            MT5 History Import Wizard
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Preview, validate, detect duplicates, and transactionally commit MT5 exported deal history.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className={`px-2 py-0.5 rounded ${step === 1 ? "bg-terminal-blue text-white" : "bg-terminal-card text-terminal-muted"}`}>
            1. Select & Upload
          </span>
          <span className="text-terminal-muted">→</span>
          <span className={`px-2 py-0.5 rounded ${step === 2 ? "bg-terminal-blue text-white" : "bg-terminal-card text-terminal-muted"}`}>
            2. Validate & Preview
          </span>
          <span className="text-terminal-muted">→</span>
          <span className={`px-2 py-0.5 rounded ${step === 3 ? "bg-terminal-emerald text-white" : "bg-terminal-card text-terminal-muted"}`}>
            3. Committed
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-terminal-rose/10 border border-terminal-rose/30 rounded text-xs text-terminal-rose flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Select Account & Upload */}
      {step === 1 && (
        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-6 max-w-2xl mx-auto space-y-5">
          <h3 className="text-sm font-semibold text-terminal-primary">Step 1: Choose Account & MT5 CSV File</h3>

          <form onSubmit={handlePreview} className="space-y-4 text-xs">
            <div>
              <label className="block text-terminal-muted mb-1.5 font-medium">Select Target Trading Account</label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-2 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                required
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.account_label} (Server: {acc.server || "Manual"} / Login: {acc.login || "Unset"})
                  </option>
                ))}
              </select>
            </div>

            {/* Drag & Drop File Input */}
            <div>
              <label className="block text-terminal-muted mb-1.5 font-medium">Upload MT5 History Export (.csv)</label>
              <div className="border-2 border-dashed border-terminal-border hover:border-terminal-blue/60 rounded-lg p-6 flex flex-col items-center justify-center space-y-2 bg-terminal-bg/40 cursor-pointer transition">
                <Upload className="w-8 h-8 text-terminal-muted" />
                <span className="text-xs text-terminal-primary font-medium">
                  {file ? file.name : "Drag and drop or click to browse CSV file"}
                </span>
                <span className="text-[11px] text-terminal-muted">
                  Supports comma, tab, or semicolon separated MT5 reports
                </span>
                <input
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileChange}
                  className="opacity-0 absolute inset-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted space-y-1">
              <div className="font-semibold text-terminal-primary flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-terminal-blue" />
                Safety Guarantee:
              </div>
              <p>• Preview mode does not modify your database records.</p>
              <p>• Re-importing previously uploaded history automatically detects and skips duplicate deals.</p>
              <p>• Deposits and balance corrections are automatically separated from trading P&L.</p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={loading || !file}
                className="px-4 py-2 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded font-medium flex items-center space-x-1.5 disabled:opacity-50 transition"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                <span>{loading ? "Inspecting File..." : "Preview & Validate"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Step 2: Validate & Preview */}
      {step === 2 && preview && (
        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-terminal-border pb-3">
            <div>
              <h3 className="text-sm font-semibold text-terminal-primary">Step 2: Review File Validation & Deal Preview</h3>
              <p className="text-xs text-terminal-muted font-mono mt-0.5">
                File: {preview.filename} • SHA-256: {preview.file_hash_sha256.slice(0, 16)}...
              </p>
            </div>
            <button
              onClick={resetWizard}
              className="text-xs text-terminal-muted hover:text-terminal-primary"
            >
              Cancel
            </button>
          </div>

          {/* Account Mismatch Warning */}
          {!preview.account_matched && (
            <div className="p-4 bg-terminal-rose/10 border border-terminal-rose/40 rounded-lg space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-terminal-rose font-bold">
                <ShieldAlert className="w-4 h-4" />
                <span>CRITICAL ACCOUNT MISMATCH WARNING</span>
              </div>
              <p className="text-terminal-muted">{preview.warning_message}</p>
              <label className="flex items-center space-x-2 text-terminal-primary font-medium pt-1">
                <input
                  type="checkbox"
                  checked={confirmOverride}
                  onChange={(e) => setConfirmOverride(e.target.checked)}
                  className="rounded border-terminal-border"
                />
                <span>I explicitly confirm this history belongs to the selected account and accept audit logging.</span>
              </label>
            </div>
          )}

          {/* Summary Metric Blocks */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
              <span className="text-terminal-muted text-[10px] uppercase">Total Rows Read</span>
              <div className="text-sm font-bold text-terminal-primary">{preview.total_rows}</div>
            </div>
            <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
              <span className="text-terminal-muted text-[10px] uppercase">Valid Deals</span>
              <div className="text-sm font-bold text-terminal-emerald">{preview.valid_rows}</div>
            </div>
            <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
              <span className="text-terminal-muted text-[10px] uppercase">Duplicate Deals</span>
              <div className="text-sm font-bold text-terminal-amber">{preview.duplicate_rows}</div>
            </div>
            <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
              <span className="text-terminal-muted text-[10px] uppercase">Balance Operations</span>
              <div className="text-sm font-bold text-terminal-blue">{preview.balance_operations_count}</div>
            </div>
            <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
              <span className="text-terminal-muted text-[10px] uppercase">Net Trading P&L</span>
              <div className={`text-sm font-bold ${parseFloat(preview.net_pnl_preview) >= 0 ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                ${preview.net_pnl_preview}
              </div>
            </div>
          </div>

          {/* Sample Rows Table */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-terminal-primary">Sample Deals Preview (First 50 Rows)</h4>
            <div className="border border-terminal-borderSubtle rounded overflow-x-auto max-h-60">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-terminal-card text-terminal-muted sticky top-0 uppercase text-[9px]">
                  <tr>
                    <th className="py-2 px-2.5">Ticket</th>
                    <th className="py-2 px-2.5">Time</th>
                    <th className="py-2 px-2.5">Symbol</th>
                    <th className="py-2 px-2.5">Type</th>
                    <th className="py-2 px-2.5">Volume</th>
                    <th className="py-2 px-2.5">Price</th>
                    <th className="py-2 px-2.5">Profit</th>
                    <th className="py-2 px-2.5">Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-terminal-borderSubtle">
                  {preview.sample_preview.map((row, idx) => (
                    <tr key={idx} className="hover:bg-terminal-hover/40">
                      <td className="py-1.5 px-2.5 text-terminal-blue">#{row.ticket}</td>
                      <td className="py-1.5 px-2.5 text-terminal-muted">{row.time}</td>
                      <td className="py-1.5 px-2.5 text-terminal-primary">{row.symbol || "BALANCE"}</td>
                      <td className="py-1.5 px-2.5 text-terminal-muted">{row.deal_type}</td>
                      <td className="py-1.5 px-2.5 text-terminal-primary">{row.volume}</td>
                      <td className="py-1.5 px-2.5 text-terminal-muted">{row.price}</td>
                      <td className="py-1.5 px-2.5 font-semibold text-terminal-primary">${row.profit}</td>
                      <td className="py-1.5 px-2.5">
                        {row.is_duplicate ? (
                          <span className="px-1 py-0.2 rounded text-[9px] bg-terminal-amber/20 text-terminal-amber">
                            Duplicate (Skip)
                          </span>
                        ) : row.is_balance_operation ? (
                          <span className="px-1 py-0.2 rounded text-[9px] bg-terminal-blue/20 text-terminal-blue">
                            Balance Op
                          </span>
                        ) : row.is_valid ? (
                          <span className="px-1 py-0.2 rounded text-[9px] bg-terminal-emerald/20 text-terminal-emerald">
                            Valid Trade
                          </span>
                        ) : (
                          <span className="px-1 py-0.2 rounded text-[9px] bg-terminal-rose/20 text-terminal-rose">
                            Error
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-terminal-border">
            <button
              onClick={resetWizard}
              className="px-3.5 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted"
            >
              ← Back
            </button>
            <button
              onClick={handleCommit}
              disabled={loading || (!preview.account_matched && !confirmOverride)}
              className="px-4 py-2 bg-terminal-emerald hover:bg-terminal-emerald/90 text-white rounded text-xs font-semibold flex items-center space-x-1.5 disabled:opacity-50 transition"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{loading ? "Committing Transaction..." : "Confirm & Commit to Database"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Committed Result */}
      {step === 3 && commitResult && (
        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-6 max-w-xl mx-auto space-y-5 text-center">
          <div className="w-12 h-12 bg-terminal-emerald/10 border border-terminal-emerald/30 rounded-full flex items-center justify-center mx-auto text-terminal-emerald">
            <CheckCircle2 className="w-6 h-6" />
          </div>

          <div>
            <h3 className="text-base font-semibold text-terminal-primary">Import Committed Successfully</h3>
            <p className="text-xs text-terminal-muted mt-1">{commitResult.message}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs font-mono text-left bg-terminal-card p-4 rounded border border-terminal-borderSubtle">
            <div>
              <span className="text-terminal-muted text-[10px]">Trading Deals Inserted:</span>
              <div className="text-sm font-bold text-terminal-emerald">{commitResult.deals_inserted}</div>
            </div>
            <div>
              <span className="text-terminal-muted text-[10px]">Reconstructed Positions:</span>
              <div className="text-sm font-bold text-terminal-blue">{commitResult.reconstructed_positions_created}</div>
            </div>
            <div>
              <span className="text-terminal-muted text-[10px]">Balance Ledger Entries:</span>
              <div className="text-sm font-bold text-terminal-primary">{commitResult.ledger_entries_inserted}</div>
            </div>
            <div>
              <span className="text-terminal-muted text-[10px]">Duplicates Skipped:</span>
              <div className="text-sm font-bold text-terminal-amber">{commitResult.duplicate_deals_skipped}</div>
            </div>
          </div>

          <div className="flex justify-center space-x-3 pt-2">
            <button
              onClick={resetWizard}
              className="px-3.5 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted"
            >
              Import Another File
            </button>
            <button
              onClick={() => onNavigate("journal")}
              className="px-4 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-semibold"
            >
              View in Trade Journal →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

