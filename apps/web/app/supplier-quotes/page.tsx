"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun } from "../../lib/api";
import {
  loadBuyerWorkflowState,
  parseWorkflowInsights,
  requireHumanApproval,
  saveBuyerWorkflowState,
  type NormalizedQuote,
} from "../../lib/buyerWorkflowState";

export default function SupplierQuotesPage() {
  const [apiKey, setApiKey] = useState("");
  const [runId, setRunId] = useState("");
  const [quoteRows, setQuoteRows] = useState<NormalizedQuote[]>([]);
  const [status, setStatus] = useState("Load supplier quotes from workflow run");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    setRunId(stored.runId);
  }, []);

  async function loadQuotes() {
    const normalizedApiKey = apiKey.trim();
    const normalizedRunId = runId.trim();
    if (!normalizedApiKey || !normalizedRunId) {
      setStatus("API key and run ID are required.");
      return;
    }

    if (!requireHumanApproval("Supplier Quotes", "Load submitted supplier quotes")) {
      setStatus("Human approval required. Quote load cancelled.");
      return;
    }

    setStatus("Loading supplier quotes...");
    try {
      const run = await getRun(normalizedApiKey, normalizedRunId);
      const insights = parseWorkflowInsights(run.resultJson);
      setQuoteRows(insights.quotes);
      saveBuyerWorkflowState({ apiKey: normalizedApiKey, runId: normalizedRunId });
      setStatus(`Loaded ${insights.quotes.length} quotes from run ${normalizedRunId}.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load quotes: ${error.message}` : "Failed to load quotes");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Quotes</h1>
        <p className="mt-3 text-slate-700">Track incoming quote submissions from selected suppliers.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={runId} onChange={(event) => setRunId(event.target.value)} placeholder="workflow run ID" />
          <button className="rounded-xl bg-ink px-4 py-2 text-white font-semibold" onClick={() => void loadQuotes()}>
            Load Quotes
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Supplier</th>
                <th className="py-2">Unit Price</th>
                <th className="py-2">MOQ</th>
                <th className="py-2">Lead Time</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {quoteRows.map((row) => (
                <tr key={row.supplier} className="border-b border-slate-100">
                  <td className="py-2">{row.supplier}</td>
                  <td className="py-2">{row.unitPriceUsd !== null ? `$${row.unitPriceUsd.toFixed(3)}` : "-"}</td>
                  <td className="py-2">{row.unitPriceUsd !== null ? `${Math.max(1000, Math.round(10000 / Math.max(row.unitPriceUsd, 1)) * 100)} units` : "-"}</td>
                  <td className="py-2">{row.leadTimeDays !== null ? `${row.leadTimeDays} days` : "-"}</td>
                  <td className="py-2">Submitted</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
