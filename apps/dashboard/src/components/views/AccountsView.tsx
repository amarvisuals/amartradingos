"use client";

import React, { useState, useEffect } from "react";
import {
  Layers,
  Plus,
  Edit,
  Archive,
  History,
  ShieldAlert,
  Check,
  X,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import { TradingAccount, AccountStageEvent } from "@/types";
import { fetchApi } from "@/lib/api";

export const AccountsView: React.FC = () => {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isAdvanceOpen, setIsAdvanceOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [selectedAccount, setSelectedAccount] = useState<TradingAccount | null>(null);
  const [stageHistory, setStageHistory] = useState<AccountStageEvent[]>([]);

  // Advance stage form
  const [newStage, setNewStage] = useState("Phase 2");
  const [advanceReason, setAdvanceReason] = useState("");
  const [advanceLoading, setAdvanceLoading] = useState(false);

  // Create account form
  const [formLabel, setFormLabel] = useState("");
  const [formFirm, setFormFirm] = useState("FTMO");
  const [formLogin, setFormLogin] = useState("");
  const [formServer, setFormServer] = useState("");
  const [formCurrency, setFormCurrency] = useState("USD");
  const [formStartingBalance, setFormStartingBalance] = useState("100000");
  const [formPhase, setFormPhase] = useState("Phase 1");
  const [formType, setFormType] = useState("Evaluation");
  const [formNotes, setFormNotes] = useState("");
  const [createLoading, setCreateLoading] = useState(false);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<TradingAccount[]>("/accounts");
      setAccounts(res);
    } catch (err: any) {
      setError(err.message || "Failed to load accounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const openAdvanceModal = (account: TradingAccount) => {
    setSelectedAccount(account);
    setNewStage(account.current_phase === "Phase 1" ? "Phase 2" : account.current_phase === "Phase 2" ? "Funded" : "Completed");
    setAdvanceReason("");
    setIsAdvanceOpen(true);
  };

  const handleAdvanceStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    try {
      setAdvanceLoading(true);
      await fetchApi(`/accounts/${selectedAccount.id}/stages`, {
        method: "POST",
        body: JSON.stringify({
          to_phase: newStage,
          reason: advanceReason || `Stage updated to ${newStage}`,
        }),
      });
      setIsAdvanceOpen(false);
      loadAccounts();
    } catch (err: any) {
      alert(`Error advancing stage: ${err.message}`);
    } finally {
      setAdvanceLoading(false);
    }
  };

  const openHistoryModal = async (account: TradingAccount) => {
    setSelectedAccount(account);
    try {
      const res = await fetchApi<AccountStageEvent[]>(`/accounts/${account.id}/stages`);
      setStageHistory(res);
      setIsHistoryOpen(true);
    } catch (err: any) {
      alert(`Error fetching history: ${err.message}`);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreateLoading(true);
      await fetchApi("/accounts", {
        method: "POST",
        body: JSON.stringify({
          account_label: formLabel,
          login: formLogin || undefined,
          server: formServer || undefined,
          currency: formCurrency,
          starting_balance: formStartingBalance,
          current_phase: formPhase,
          account_type: formType,
          notes: formNotes || undefined,
        }),
      });
      setIsCreateOpen(false);
      // Reset
      setFormLabel("");
      setFormLogin("");
      setFormServer("");
      setFormStartingBalance("100000");
      loadAccounts();
    } catch (err: any) {
      alert(`Error creating account: ${err.message}`);
    } finally {
      setCreateLoading(false);
    }
  };

  const handleArchiveAccount = async (account: TradingAccount) => {
    if (!confirm(`Are you sure you want to archive '${account.account_label}'? Records will be preserved in database audit.`)) {
      return;
    }
    try {
      await fetchApi(`/accounts/${account.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: true }),
      });
      loadAccounts();
    } catch (err: any) {
      alert(`Error archiving account: ${err.message}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <Layers className="w-5 h-5 text-terminal-blue" />
            Accounts & Prop-Firm Challenges
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Configure challenge profit targets, daily loss limits, and immutable stage history.
          </p>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-medium flex items-center space-x-1.5 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>New Account</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : error ? (
        <div className="p-4 bg-terminal-rose/10 border border-terminal-rose/30 rounded text-xs text-terminal-rose">
          {error}
        </div>
      ) : accounts.length === 0 ? (
        <div className="text-center py-12 bg-terminal-surface border border-terminal-border rounded-lg">
          <p className="text-sm text-terminal-muted">No accounts found. Create your first challenge account.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const isDemo = acc.account_label.toUpperCase().includes("DEMO");
            return (
              <div
                key={acc.id}
                className="p-4 bg-terminal-surface border border-terminal-border rounded-lg space-y-3 relative hover:border-terminal-blue/40 transition"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <h3 className="text-sm font-semibold text-terminal-primary">{acc.account_label}</h3>
                      {isDemo && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-terminal-amber/20 text-terminal-amber border border-terminal-amber/40">
                          DEMO
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-terminal-muted font-mono mt-0.5">
                      {acc.server || "Manual"} • Login: {acc.login ? `****${acc.login.slice(-3)}` : "None"}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                      acc.current_phase === "Funded"
                        ? "bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/40"
                        : acc.current_phase === "Failed"
                        ? "bg-terminal-rose/20 text-terminal-rose border border-terminal-rose/40"
                        : "bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/40"
                    }`}
                  >
                    {acc.current_phase}
                  </span>
                </div>

                {/* Balances */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-terminal-borderSubtle text-[11px] font-mono">
                  <div>
                    <span className="text-terminal-muted text-[9px] uppercase">Starting</span>
                    <div className="text-terminal-primary">${parseFloat(acc.starting_balance).toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-terminal-muted text-[9px] uppercase">Balance</span>
                    <div className="text-terminal-primary">${parseFloat(acc.current_balance).toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-terminal-muted text-[9px] uppercase">Equity</span>
                    <div className="text-terminal-primary font-bold">${parseFloat(acc.current_equity).toLocaleString()}</div>
                  </div>
                </div>

                {/* Rules Details */}
                {acc.rules && (
                  <div className="text-[10px] font-mono bg-terminal-bg/50 p-2 rounded border border-terminal-borderSubtle space-y-1">
                    <div className="flex justify-between">
                      <span className="text-terminal-muted">Target:</span>
                      <span className="text-terminal-primary">${parseFloat(acc.rules.profit_target_amount).toLocaleString()} ({acc.rules.profit_target_pct}%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-terminal-muted">Daily Loss Limit:</span>
                      <span className="text-terminal-primary">${parseFloat(acc.rules.daily_loss_limit_amount).toLocaleString()} ({acc.rules.daily_drawdown_type})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-terminal-muted">Max Loss Limit:</span>
                      <span className="text-terminal-primary">${parseFloat(acc.rules.max_loss_limit_amount).toLocaleString()} ({acc.rules.max_drawdown_type})</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => openHistoryModal(acc)}
                    className="text-xs text-terminal-muted hover:text-terminal-primary flex items-center space-x-1"
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Stage History</span>
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openAdvanceModal(acc)}
                      className="px-2 py-1 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-[11px] font-medium text-terminal-blue"
                    >
                      Advance Phase
                    </button>
                    <button
                      onClick={() => handleArchiveAccount(acc)}
                      className="p-1 text-terminal-muted hover:text-terminal-rose transition"
                      title="Archive Account"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Advance Stage Modal */}
      {isAdvanceOpen && selectedAccount && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">
                Advance Stage: {selectedAccount.account_label}
              </h3>
              <button onClick={() => setIsAdvanceOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdvanceStage} className="space-y-4 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Target Phase</label>
                <select
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                >
                  <option value="Phase 1">Phase 1</option>
                  <option value="Phase 2">Phase 2</option>
                  <option value="Funded">Funded (Passed)</option>
                  <option value="Completed">Completed</option>
                  <option value="Paused">Paused</option>
                  <option value="Failed">Failed (Rule Breached)</option>
                </select>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Audit Reason / Justification</label>
                <textarea
                  value={advanceReason}
                  onChange={(e) => setAdvanceReason(e.target.value)}
                  placeholder="e.g. Target reached with 10 trading days. Verification approved by firm."
                  rows={3}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  required
                />
              </div>

              <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted">
                ⚠️ All stage changes are recorded in an immutable audit ledger with timestamp and reason.
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdvanceOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={advanceLoading}
                  className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {advanceLoading ? "Recording..." : "Confirm Stage Change"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stage History Modal */}
      {isHistoryOpen && selectedAccount && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <div>
                <h3 className="text-sm font-semibold text-terminal-primary">Immutable Stage History</h3>
                <p className="text-xs text-terminal-muted font-mono">{selectedAccount.account_label}</p>
              </div>
              <button onClick={() => setIsHistoryOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-3 pr-1 text-xs">
              {stageHistory.map((item, idx) => (
                <div key={item.id} className="p-3 bg-terminal-bg/60 border border-terminal-borderSubtle rounded space-y-1">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-terminal-blue font-medium">
                      {item.from_phase} → {item.to_phase}
                    </span>
                    <span className="text-[10px] text-terminal-muted">
                      {new Date(item.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-terminal-muted text-[11px]">{item.reason || "No reason specified"}</p>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setIsHistoryOpen(false)}
                className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Account Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Create New Account / Prop Challenge</h3>
              <button onClick={() => setIsCreateOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Account Label</label>
                <input
                  type="text"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="e.g. FTMO $100k Swing #2"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Login (MT5 / Broker)</label>
                  <input
                    type="text"
                    value={formLogin}
                    onChange={(e) => setFormLogin(e.target.value)}
                    placeholder="e.g. 21094821"
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Server</label>
                  <input
                    type="text"
                    value={formServer}
                    onChange={(e) => setFormServer(e.target.value)}
                    placeholder="e.g. FTMO-Server"
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Starting Balance</label>
                  <input
                    type="number"
                    value={formStartingBalance}
                    onChange={(e) => setFormStartingBalance(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Currency</label>
                  <input
                    type="text"
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Phase</label>
                  <select
                    value={formPhase}
                    onChange={(e) => setFormPhase(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  >
                    <option value="New">New</option>
                    <option value="Phase 1">Phase 1</option>
                    <option value="Phase 2">Phase 2</option>
                    <option value="Funded">Funded</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Notes / Plan</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Trading strategy, rules, consistency requirements..."
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading}
                  className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {createLoading ? "Creating..." : "Create Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

