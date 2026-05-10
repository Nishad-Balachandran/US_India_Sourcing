"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun } from "../../lib/api";
import {
  loadBuyerWorkflowState,
  parseWorkflowInsights,
  requireHumanApproval,
  saveBuyerWorkflowState,
  type SupplierMatch,
} from "../../lib/buyerWorkflowState";

export default function SupplierMatchingPage() {
  const [apiKey, setApiKey] = useState("");
  const [runId, setRunId] = useState("");
  const [matches, setMatches] = useState<SupplierMatch[]>([]);
  const [status, setStatus] = useState("Load matched suppliers from current run");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    setRunId(stored.runId);
  }, []);

  async function loadMatches() {
    const normalizedApiKey = apiKey.trim();
    const normalizedRunId = runId.trim();
    if (!normalizedApiKey || !normalizedRunId) {
      setStatus("API key and run ID are required.");
      return;
    }

    if (!requireHumanApproval("Supplier Matching", "Load AI supplier matches from workflow run")) {
      setStatus("Human approval required. Supplier matching load cancelled.");
      return;
    }

    setStatus("Loading supplier matches...");
    try {
      const run = await getRun(normalizedApiKey, normalizedRunId);
      const insights = parseWorkflowInsights(run.resultJson);
      setMatches(insights.supplierMatches);
      saveBuyerWorkflowState({ apiKey: normalizedApiKey, runId: normalizedRunId });
      setStatus(`Loaded ${insights.supplierMatches.length} supplier matches from run ${normalizedRunId}.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load matches: ${error.message}` : "Failed to load matches");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Matching</h1>
        <p className="mt-3 text-slate-700">Shortlisted suppliers ranked by category fit, trust score, and delivery readiness.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={runId} onChange={(event) => setRunId(event.target.value)} placeholder="workflow run ID" />
          <button className="rounded-xl bg-ink px-4 py-2 text-white font-semibold" onClick={() => void loadMatches()}>
            Load Matches
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {matches.map((match, index) => (
            <article key={match.name} className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="font-bold text-slate-900">{match.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{match.city || "-"}</p>
              <p className="mt-2 text-sm"><span className="font-semibold">Match score:</span> {match.score !== null ? match.score : 90 - index}</p>
              <p className="text-sm"><span className="font-semibold">Lead time:</span> {match.leadTimeDays !== null ? `${match.leadTimeDays} days` : "TBD"}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
