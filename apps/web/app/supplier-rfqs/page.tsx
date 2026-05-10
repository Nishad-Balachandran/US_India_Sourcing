"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import {
  loadBuyerWorkflowState,
  requestHumanApprovalToken,
  requireHumanApproval,
} from "../../lib/buyerWorkflowState";
import { listSupplierRfqs, markSupplierRfqReviewing, type SupplierRfq } from "../../lib/api";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function SupplierRfqsPage() {
  const [apiKey, setApiKey] = useState("");
  const [rows, setRows] = useState<SupplierRfq[]>([]);
  const [status, setStatus] = useState("Review incoming RFQs and assign quote prep");
  const [loading, setLoading] = useState(false);

  const newCount = useMemo(() => rows.filter((row) => row.status === "new").length, [rows]);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
  }, []);

  useEffect(() => {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      return;
    }
    void refreshRfqs(normalizedApiKey);
  }, [apiKey]);

  async function refreshRfqs(key: string) {
    setLoading(true);
    try {
      const response = await listSupplierRfqs(key, 30);
      setRows(response.rfqs);
      saveSupplierWorkflowState({ rfqInboxCount: response.rfqs.length });
      setStatus(`Loaded ${response.rfqs.length} RFQs from API.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load RFQs: ${error.message}` : "Failed to load RFQs");
    } finally {
      setLoading(false);
    }
  }

  async function markReviewing(id: string) {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("API key is required. Complete buyer onboarding first or paste key.");
      return;
    }

    let approvalId: string | null = null;
    try {
      approvalId = await requestHumanApprovalToken(
        normalizedApiKey,
        "Supplier RFQs",
        "Move RFQ into reviewing state",
      );
    } catch (error) {
      setStatus(error instanceof Error ? `Approval failed: ${error.message}` : "Approval failed");
      return;
    }

    if (!approvalId && !requireHumanApproval("Supplier RFQs", "Move RFQ into reviewing state")) {
      setStatus("Human approval required. RFQ status unchanged.");
      return;
    }
    if (!approvalId) {
      setStatus("Backend approval token is required for this action.");
      return;
    }

    setLoading(true);
    try {
      await markSupplierRfqReviewing(normalizedApiKey, id, approvalId);
      await refreshRfqs(normalizedApiKey);
      setStatus(`RFQ ${id} moved to reviewing.`);
    } catch (error) {
      setStatus(error instanceof Error ? `RFQ update failed: ${error.message}` : "RFQ update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier RFQ Inbox</h1>
        <input
          className="mt-4 h-11 w-full rounded-xl border border-slate-300 px-3"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="x-api-key"
        />
        <p className="mt-3 text-slate-700">New RFQs: <span className="font-semibold">{newCount}</span></p>
        <p className="mt-2 text-sm text-slate-600">{status}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">RFQ ID</th>
                <th className="py-2">Buyer</th>
                <th className="py-2">Product</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Delivery</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-2">{row.id}</td>
                  <td className="py-2">{row.buyer}</td>
                  <td className="py-2">{row.product}</td>
                  <td className="py-2">{row.quantity}</td>
                  <td className="py-2">{row.deliveryDays} days</td>
                  <td className="py-2 capitalize">{row.status}</td>
                  <td className="py-2">
                    <button
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold disabled:opacity-50"
                      onClick={() => markReviewing(row.id)}
                      disabled={loading}
                    >
                      Start Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
