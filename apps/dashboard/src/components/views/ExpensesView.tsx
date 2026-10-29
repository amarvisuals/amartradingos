"use client";

import React, { useState, useEffect } from "react";
import {
  Wallet,
  Plus,
  DollarSign,
  Tag,
  Receipt,
  X,
  RefreshCw,
  PieChart,
} from "lucide-react";
import { Expense, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

export const ExpensesView: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [category, setCategory] = useState("CHALLENGE_PURCHASE");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [desc, setDesc] = useState("");
  const [receiptRef, setReceiptRef] = useState("");
  const [linkedAccount, setLinkedAccount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      setError(null);
      const [eRes, aRes] = await Promise.all([
        fetchApi<Expense[]>("/expenses"),
        fetchApi<TradingAccount[]>("/accounts"),
      ]);
      setExpenses(eRes);
      setAccounts(aRes);
    } catch (err: any) {
      setError(err.message || "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, []);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await fetchApi("/expenses", {
        method: "POST",
        body: JSON.stringify({
          category,
          amount,
          currency,
          description: desc,
          receipt_ref: receiptRef || undefined,
          account_id: linkedAccount || undefined,
        }),
      });
      setIsModalOpen(false);
      setAmount("");
      setDesc("");
      setReceiptRef("");
      loadExpenses();
    } catch (err: any) {
      alert(`Error recording expense: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const totalExpenseNum = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  // Group by category
  const byCategory: { [key: string]: number } = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + parseFloat(e.amount);
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <Wallet className="w-5 h-5 text-terminal-rose" />
            Trading Expenses & Capital Ledger
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Audit evaluation fees, VPS costs, and platform expenses separated cleanly from trading P&L.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-medium flex items-center space-x-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Record Expense</span>
        </button>
      </div>

      {/* KPI Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Total Trading Expenses</span>
          <div className="text-xl font-bold font-mono text-terminal-rose mt-1">
            ${totalExpenseNum.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">{expenses.length} invoices logged</p>
        </div>

        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Evaluation & Reset Fees</span>
          <div className="text-xl font-bold font-mono text-terminal-primary mt-1">
            ${((byCategory["CHALLENGE_PURCHASE"] || 0) + (byCategory["RESET_FEE"] || 0)).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Direct challenge expenditures</p>
        </div>

        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Infrastructure & VPS</span>
          <div className="text-xl font-bold font-mono text-terminal-primary mt-1">
            ${(byCategory["VPS_HOSTING"] || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Low-latency VPS & software</p>
        </div>

        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <span className="text-[10px] text-terminal-muted uppercase font-mono">Platform / Misc Costs</span>
          <div className="text-xl font-bold font-mono text-terminal-primary mt-1">
            ${((byCategory["PLATFORM_SOFTWARE"] || 0) + (byCategory["OTHER"] || 0)).toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-terminal-muted mt-1">Data feeds & trading tooling</p>
        </div>
      </div>

      {/* Expenses Table */}
      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : (
        <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal-card border-b border-terminal-border text-terminal-muted font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Description</th>
                <th className="py-2.5 px-3">Receipt / Invoice</th>
                <th className="py-2.5 px-3">Linked Account</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-borderSubtle font-mono">
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-terminal-muted">
                    No trading expenses recorded.
                  </td>
                </tr>
              ) : (
                expenses.map((e) => (
                  <tr key={e.id} className="hover:bg-terminal-hover/40 transition">
                    <td className="py-2 px-3 text-terminal-muted">{new Date(e.date).toLocaleDateString()}</td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-terminal-card border border-terminal-borderSubtle text-terminal-primary">
                        {e.category}
                      </span>
                    </td>
                    <td className="py-2 px-3 font-bold text-terminal-rose">
                      ${parseFloat(e.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-2 px-3 text-terminal-primary">{e.description}</td>
                    <td className="py-2 px-3 text-terminal-blue">{e.receipt_ref || "-"}</td>
                    <td className="py-2 px-3 text-terminal-muted">
                      {accounts.find((a) => a.id === e.account_id)?.account_label || "General Operating"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Record Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Record Trading Expense</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Expense Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                >
                  <option value="CHALLENGE_PURCHASE">CHALLENGE_PURCHASE</option>
                  <option value="RESET_FEE">RESET_FEE</option>
                  <option value="VPS_HOSTING">VPS_HOSTING</option>
                  <option value="PLATFORM_SOFTWARE">PLATFORM_SOFTWARE</option>
                  <option value="WITHDRAWAL_FEE">WITHDRAWAL_FEE</option>
                  <option value="OTHER">OTHER</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 540.00"
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Currency</label>
                  <input
                    type="text"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Description</label>
                <input
                  type="text"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="e.g. FTMO 100k Evaluation Challenge Account Fee"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Receipt / Invoice Ref</label>
                <input
                  type="text"
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  placeholder="e.g. INV-2026-88192"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Associate Account (Optional)</label>
                <select
                  value={linkedAccount}
                  onChange={(e) => setLinkedAccount(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                >
                  <option value="">General (No specific account)</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3.5 py-1.5 bg-terminal-rose hover:bg-terminal-rose/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {submitting ? "Saving..." : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

