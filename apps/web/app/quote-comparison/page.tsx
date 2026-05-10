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

export default function QuoteComparisonPage() {
  const [apiKey, setApiKey] = useState("");
  const [runId, setRunId] = useState("");
  const [quotes, setQuotes] = useState<NormalizedQuote[]>([]);
  const [status, setStatus] = useState("Load normalized quote comparison from workflow run");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    setRunId(stored.runId);
  }, []);

  async function loadComparison() {
    const normalizedApiKey = apiKey.trim();
    const normalizedRunId = runId.trim();
    if (!normalizedApiKey || !normalizedRunId) {
      setStatus("API key and run ID are required.");
      return;
    }

    if (!requireHumanApproval("Quote Comparison", "Load AI normalized quote comparison")) {
      setStatus("Human approval required. Comparison load cancelled.");
      return;
    }

    setStatus("Loading normalized quotes...");
    try {
      const run = await getRun(normalizedApiKey, normalizedRunId);
      const insights = parseWorkflowInsights(run.resultJson);
      setQuotes(insights.quotes);
      saveBuyerWorkflowState({ apiKey: normalizedApiKey, runId: normalizedRunId });
      setStatus(`Loaded ${insights.quotes.length} normalized quotes.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load comparison: ${error.message}` : "Failed to load comparison");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Quote Comparison</h1>
        <p className="mt-3 text-slate-700">Normalized view of commercial terms for faster supplier award decisions.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={runId} onChange={(event) => setRunId(event.target.value)} placeholder="workflow run ID" />
          <button className="rounded-xl bg-ink px-4 py-2 text-white font-semibold" onClick={() => void loadComparison()}>
            Load Comparison
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Supplier</th>
                <th className="py-2">Unit Price</th>
                <th className="py-2">Freight</th>
                <th className="py-2">Total</th>
                <th className="py-2">Lead Time</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.supplier} className="border-b border-slate-100">
                  <td className="py-2">{quote.supplier}</td>
                  <td className="py-2">{quote.unitPriceUsd !== null ? `$${quote.unitPriceUsd.toFixed(3)}` : "-"}</td>
                  <td className="py-2">{quote.freightUsd !== null ? `$${quote.freightUsd.toFixed(3)}` : "-"}</td>
                  <td className="py-2 font-semibold">{quote.totalUsd !== null ? `$${quote.totalUsd.toFixed(3)}` : "-"}</td>
                  <td className="py-2">{quote.leadTimeDays !== null ? `${quote.leadTimeDays} days` : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
