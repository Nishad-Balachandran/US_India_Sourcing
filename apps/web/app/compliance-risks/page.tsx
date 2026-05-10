"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun } from "../../lib/api";
import {
  loadBuyerWorkflowState,
  parseWorkflowInsights,
  requireHumanApproval,
  saveBuyerWorkflowState,
  type ComplianceRisk,
} from "../../lib/buyerWorkflowState";

type Risk = ComplianceRisk & { id: string };

export default function ComplianceRisksPage() {
  const [apiKey, setApiKey] = useState("");
  const [runId, setRunId] = useState("");
  const [status, setStatus] = useState("Load compliance risks from workflow run");
  const [risks, setRisks] = useState<Risk[]>([]);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    setRunId(stored.runId);
  }, []);

  async function loadRisks() {
    const normalizedApiKey = apiKey.trim();
    const normalizedRunId = runId.trim();
    if (!normalizedApiKey || !normalizedRunId) {
      setStatus("API key and run ID are required.");
      return;
    }

    if (!requireHumanApproval("Compliance Risks", "Load AI compliance risk flags")) {
      setStatus("Human approval required. Compliance risk load cancelled.");
      return;
    }

    setStatus("Loading compliance risks...");
    try {
      const run = await getRun(normalizedApiKey, normalizedRunId);
      const insights = parseWorkflowInsights(run.resultJson);
      const mapped = insights.complianceRisks.map((risk, index) => ({
        ...risk,
        id: `risk-${index + 1}`,
      }));
      setRisks(mapped);
      saveBuyerWorkflowState({ apiKey: normalizedApiKey, runId: normalizedRunId });
      setStatus(`Loaded ${mapped.length} compliance risk(s).`);
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load risks: ${error.message}` : "Failed to load risks");
    }
  }

  function resolveRisk(id: string) {
    if (!requireHumanApproval("Compliance Risks", "Mark risk as resolved")) {
      setStatus("Human approval required. Risk remains unresolved.");
      return;
    }
    setRisks((prev) => prev.filter((risk) => risk.id !== id));
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">AI Compliance Risk Flags</h1>
        <p className="mt-3 text-slate-700">AI highlights potential compliance blockers before order confirmation.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={runId} onChange={(event) => setRunId(event.target.value)} placeholder="workflow run ID" />
          <button className="rounded-xl bg-ink px-4 py-2 text-white font-semibold" onClick={() => void loadRisks()}>
            Load Risks
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 space-y-3">
          {risks.length === 0 && <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">All flagged risks are resolved.</p>}
          {risks.map((risk) => (
            <article key={risk.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Severity: {risk.severity}</p>
              <h2 className="mt-1 font-bold text-slate-900">{risk.risk}</h2>
              <p className="mt-2 text-sm text-slate-700">Mitigation: {risk.mitigation}</p>
              <button className="mt-3 rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold" onClick={() => resolveRisk(risk.id)}>
                Mark Resolved
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
