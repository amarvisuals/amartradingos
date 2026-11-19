"use client";

import React, { useState, useEffect } from "react";
import {
  ArrowDownLeft,
  Plus,
  CheckCircle2,
  Clock,
  DollarSign,
  Calendar,
  X,
  RefreshCw,
  AlertTriangle,
  ExternalLink,
  Wallet,
  Zap,
  Sparkles,
} from "lucide-react";
import { Payout, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

export const PayoutManagerView: React.FC = () => {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);

  // New payout form
  const [reqAccount, setReqAccount] = useState("");
  const [reqAmount, setReqAmount] = useState("");
  const [reqCurrency, setReqCurrency] = useState("USD");
  const [reqRef, setReqRef] = useState("");
  const [reqNotes, setReqNotes] = useState("");
  const [reqLoading, setReqLoading] = useState(false);

  // Update status form
  const [upStatus, setUpStatus] = useState("RECEIVED");
  const [upReceivedAmount, setUpReceivedAmount] = useState("");
  const [upFees, setUpFees] = useState("0");
  const [upRef, setUpRef] = useState("");
  const [upNotes, setUpNotes] = useState("");
  const [upLoading, setUpLoading] = useState(false);

  const loadPayouts = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pRes, aRes] = await Promise.all([
        fetchApi<Payout[]>("/payouts"),
        fetchApi<TradingAccount[]>("/accounts"),
      ]);
      setPayouts(pRes);
      setAccounts(aRes);
      if (aRes.length > 0) {
        setReqAccount(aRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load payouts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayouts();
  }, []);

  const handleCreatePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setReqLoading(true);
      await fetchApi("/payouts", {
        method: "POST",
        body: JSON.stringify({
          account_id: reqAccount,
          requested_amount: reqAmount,
          currency: reqCurrency,
          status: "REQUESTED",
          transaction_reference: reqRef || undefined,
          notes: reqNotes || undefined,
        }),
      });
      setIsRequestOpen(false);
      setReqAmount("");
      setReqRef("");
      setReqNotes("");
      loadPayouts();
    } catch (err: any) {
      alert(`Error creating payout request: ${err.message}`);
    } finally {
      setReqLoading(false);
    }
  };

  const openUpdateModal = (p: Payout) => {
    setSelectedPayout(p);
    setUpStatus(p.status === "REQUESTED" ? "RECEIVED" : p.status);
    setUpReceivedAmount(p.received_amount || p.requested_amount);
    setUpFees(p.fees || "0");
    setUpRef(p.transaction_reference || "");
    setUpNotes(p.notes || "");
    setIsUpdateOpen(true);
  };

  const handleUpdatePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayout) return;
    try {
      setUpLoading(true);
      await fetchApi(`/payouts/${selectedPayout.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: upStatus,
          received_amount: upStatus === "RECEIVED" ? upReceivedAmount : undefined,
          fees: upFees,
          transaction_reference: upRef || undefined,
          notes: upNotes || undefined,
        }),
      });
      setIsUpdateOpen(false);
      loadPayouts();
    } catch (err: any) {
      alert(`Error updating payout: ${err.message}`);
    } finally {
      setUpLoading(false);
    }
  };

  // Metrics separation
  const totalReceived = payouts
    .filter((p) => p.status === "RECEIVED" && p.received_amount)
    .reduce((sum, p) => sum + parseFloat(p.received_amount || "0"), 0);

  const totalPending = payouts
    .filter((p) => ["REQUESTED", "APPROVED", "PROCESSING"].includes(p.status))
    .reduce((sum, p) => sum + parseFloat(p.requested_amount), 0);

  const totalFees = payouts
    .filter((p) => p.status === "RECEIVED")
    .reduce((sum, p) => sum + parseFloat(p.fees || "0"), 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <ArrowDownLeft className="w-5 h-5 text-terminal-emerald" />
            Payout Manager
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Audit requested vs actually received payouts with fee deductions and transaction reference tracking.
          </p>
        </div>

        <button
          onClick={() => setIsRequestOpen(true)}
          className="px-3.5 py-1.5 bg-terminal-emerald hover:bg-terminal-emerald/90 text-white rounded text-xs font-medium flex items-center space-x-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Record Payout Request</span>
        </button>
      </div>

      {/* Real Payout Wallets 1-Click Gateways */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Rise Works Wallet */}
        <div className="bg-terminal-surface border border-terminal-border rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-terminal-blue/60 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-terminal-blue/15 border border-terminal-blue/30 flex items-center justify-center font-bold text-terminal-blue font-mono text-sm">
                  RISE
                </div>
                <div>
                  <h3 className="text-sm font-bold text-terminal-primary flex items-center gap-1.5">
                    Rise Works Payout Wallet
                    <span className="w-2 h-2 rounded-full bg-terminal-emerald animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-terminal-muted font-mono">Contractor Payout Rail • USD / EUR / Crypto</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/20 font-semibold">
                ACTIVE GATEWAY
              </span>
            </div>
            <p className="text-xs text-terminal-muted mt-2.5 leading-relaxed">
              Official institutional contractor payout rail used by prop firms (Funding Pips, Blue Guardian, etc.) for direct bank wire and stablecoin payouts.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-terminal-border flex items-center justify-between">
            <span className="text-[11px] font-mono text-terminal-muted">Official Portal: app.rise.works</span>
            <a
              href="https://app.rise.works"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Open Rise Wallet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Binance Crypto Wallet */}
        <div className="bg-terminal-surface border border-terminal-border rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-terminal-yellow/60 transition-colors">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-terminal-yellow/15 border border-terminal-yellow/30 flex items-center justify-center font-bold text-terminal-yellow font-mono text-sm">
                  BINANCE
                </div>
                <div>
                  <h3 className="text-sm font-bold text-terminal-primary flex items-center gap-1.5">
                    Binance Funding &amp; Spot Wallet
                    <span className="w-2 h-2 rounded-full bg-terminal-emerald animate-pulse" />
                  </h3>
                  <p className="text-[10px] text-terminal-muted font-mono">USDT / USDC Multi-Chain • Sub-Second Receipt</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-yellow/10 text-terminal-yellow border border-terminal-yellow/20 font-semibold">
                CRYPTO DIRECT
              </span>
            </div>
            <p className="text-xs text-terminal-muted mt-2.5 leading-relaxed">
              Instant crypto withdrawal destination for NYS Markets and prop payouts via USDT (TRC-20 / BEP-20 / ERC-20) with immediate P2P bank liquidation.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-terminal-border flex items-center justify-between">
            <span className="text-[11px] font-mono text-terminal-muted">Official Portal: binance.com/wallet</span>
            <a
              href="https://www.binance.com/en/my/wallet/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 bg-[#f59e0b] hover:bg-[#d97706] text-black font-semibold rounded text-xs font-mono flex items-center gap-1.5 transition shadow-sm"
            >
              <span>Open Binance Wallet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Actually Received (In Bank)</span>
          <div className="text-xl font-bold font-mono text-terminal-emerald mt-1">
            ${totalReceived.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Realized extracted prop firm profits</p>
        </div>

        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Pending In Transit</span>
          <div className="text-xl font-bold font-mono text-terminal-amber mt-1">
            ${totalPending.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Requested withdrawals awaiting broker clearance</p>
        </div>

        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Total Wire / Processing Fees</span>
          <div className="text-xl font-bold font-mono text-terminal-muted mt-1">
            ${totalFees.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Intermediary bank & crypto withdrawal charges</p>
        </div>
      </div>

      {/* Payouts Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : (
        <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal-card border-b border-terminal-border text-terminal-muted font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Request Date</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Requested</th>
                <th className="py-2.5 px-3">Received Amount</th>
                <th className="py-2.5 px-3">Fees</th>
                <th className="py-2.5 px-3">Bank Date</th>
                <th className="py-2.5 px-3">Reference</th>
                <th className="py-2.5 px-3">Notes</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-borderSubtle font-mono">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-terminal-muted">
                    No payout records found.
                  </td>
                </tr>
              ) : (
                payouts.map((p) => {
                  const isReceived = p.status === "RECEIVED";
                  return (
                    <tr key={p.id} className="hover:bg-terminal-hover/40 transition">
                      <td className="py-2 px-3 text-terminal-muted">{new Date(p.request_date).toLocaleDateString()}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] ${
                            isReceived
                              ? "bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30 font-bold"
                              : p.status === "PROCESSING"
                              ? "bg-terminal-amber/10 text-terminal-amber border border-terminal-amber/30"
                              : "bg-terminal-blue/10 text-terminal-blue border border-terminal-blue/30"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2 px-3 font-semibold text-terminal-primary">
                        ${parseFloat(p.requested_amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3 font-bold text-terminal-emerald">
                        {p.received_amount ? `$${parseFloat(p.received_amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}` : "-"}
                      </td>
                      <td className="py-2 px-3 text-terminal-muted">
                        ${parseFloat(p.fees).toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-terminal-muted">
                        {p.bank_received_date ? new Date(p.bank_received_date).toLocaleDateString() : "-"}
                      </td>
                      <td className="py-2 px-3 text-terminal-blue">{p.transaction_reference || "-"}</td>
                      <td className="py-2 px-3 text-terminal-muted truncate max-w-[150px]">{p.notes || "-"}</td>
                      <td className="py-2 px-3 text-right">
                        <button
                          onClick={() => openUpdateModal(p)}
                          className="px-2 py-1 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-[11px] text-terminal-primary font-medium"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Record Payout Request Modal */}
      {isRequestOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Record Payout Request</h3>
              <button onClick={() => setIsRequestOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePayout} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Source Account</label>
                <select
                  value={reqAccount}
                  onChange={(e) => setReqAccount(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label} (Phase: {a.current_phase})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Requested Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={reqAmount}
                    onChange={(e) => setReqAmount(e.target.value)}
                    placeholder="e.g. 5000.00"
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Currency</label>
                  <input
                    type="text"
                    value={reqCurrency}
                    onChange={(e) => setReqCurrency(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Transaction / Ticket Ref (Optional)</label>
                <input
                  type="text"
                  value={reqRef}
                  onChange={(e) => setReqRef(e.target.value)}
                  placeholder="e.g. DEEL-REQ-98124"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Notes</label>
                <textarea
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Profit split percentage, bank details, payout cycle..."
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsRequestOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reqLoading}
                  className="px-3.5 py-1.5 bg-terminal-emerald hover:bg-terminal-emerald/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {reqLoading ? "Saving..." : "Save Payout Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update / Mark Received Modal */}
      {isUpdateOpen && selectedPayout && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Update Payout Status</h3>
              <button onClick={() => setIsUpdateOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdatePayout} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Status</label>
                <select
                  value={upStatus}
                  onChange={(e) => setUpStatus(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                >
                  <option value="REQUESTED">REQUESTED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="PROCESSING">PROCESSING</option>
                  <option value="RECEIVED">RECEIVED (In Bank)</option>
                  <option value="REJECTED">REJECTED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              {upStatus === "RECEIVED" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-terminal-muted mb-1">Net Received Amount ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={upReceivedAmount}
                      onChange={(e) => setUpReceivedAmount(e.target.value)}
                      className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-terminal-muted mb-1">Fees Deducted ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={upFees}
                      onChange={(e) => setUpFees(e.target.value)}
                      className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-terminal-muted mb-1">Transaction Reference</label>
                <input
                  type="text"
                  value={upRef}
                  onChange={(e) => setUpRef(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Notes</label>
                <textarea
                  value={upNotes}
                  onChange={(e) => setUpNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsUpdateOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={upLoading}
                  className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {upLoading ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

