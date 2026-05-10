"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun, listRuns } from "../../lib/api";

type RunRow = {
  id?: string;
  status?: string;
  buyerName?: string;
  resultJson?: string | null;
  error?: string | null;
  updatedAt?: string;
};

type AgentActivity = {
  key: string;
  label: string;
  summary: string;
};

const AGENT_LABELS: Record<string, string> = {
  buyerRequest: "Buyer Intent Parser",
  requirement: "Requirement Structuring Agent",
  supplierShortlist: "Supplier Discovery Agent",
  rfq: "RFQ Builder Agent",
  quotes: "Quote Normalization Agent",
  recommendedSupplier: "Recommendation Agent",
  negotiationResult: "Negotiation Copilot Agent",
  supplierRisk: "Risk Scoring Agent",
  landedCost: "Landed Cost Agent",
  compliance: "Compliance Agent",
  sampleWorkflow: "Sample & Inspection Agent",
  inspection: "Quality Inspection Agent",
  documents: "Trade Documents Agent",
  shipment: "Shipment Orchestration Agent",
  disputeResolutionTemplate: "Dispute Resolution Agent",
  reorderSuggestion: "Reorder Intelligence Agent",
  supplierGrowthAdvice: "Supplier Growth Agent",
};

function asObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function parseRunPayload(resultJson?: string | null): Record<string, unknown> | null {
  if (!resultJson) return null;
  try {
    return JSON.parse(resultJson) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function summarizeActivity(key: string, value: unknown): string {
  if (key === "supplierShortlist" && Array.isArray(value)) {
    return `${value.length} suppliers shortlisted`;
  }

  if (key === "quotes" && Array.isArray(value)) {
    return `${value.length} normalized quotes prepared`;
  }

  if (key === "recommendedSupplier" && typeof value === "string") {
    return `Recommended supplier: ${value}`;
  }

  if (key === "landedCost") {
    const obj = asObject(value);
    const total = obj?.total;
    return typeof total === "number" ? `Total landed cost: USD ${total.toFixed(2)}` : "Landed cost computed";
  }

  if (key === "supplierRisk") {
    const obj = asObject(value);
    const score = obj?.score;
    const label = obj?.label;
    if (typeof score === "number" && typeof label === "string") {
      return `Risk ${score.toFixed(1)} (${label})`;
    }
    return "Supplier risk evaluated";
  }

  if (key === "shipment") {
    const obj = asObject(value);
    const milestones = obj?.milestones;
    if (Array.isArray(milestones)) {
      return `${milestones.length} shipment milestones generated`;
    }
    return "Shipment plan created";
  }

  if (key === "compliance") {
    const obj = asObject(value);
    const blockers = obj?.blockers;
    if (Array.isArray(blockers) && blockers.length === 0) {
      return "No compliance blockers found";
    }
    return "Compliance checks completed";
  }

  if (key === "documents") {
    const obj = asObject(value);
    if (obj) {
      return `${Object.keys(obj).length} document sets generated`;
    }
    return "Trade documents generated";
  }

  return "Step completed";
}

function buildAgentActivities(payload: Record<string, unknown> | null): AgentActivity[] {
  if (!payload) return [];

  const orderedKeys = Object.keys(AGENT_LABELS).filter((key) => key in payload);
  return orderedKeys.map((key) => ({
    key,
    label: AGENT_LABELS[key] ?? key,
    summary: summarizeActivity(key, payload[key]),
  }));
}

export default function RunsPage() {
  const [apiKey, setApiKey] = useState("");
  const [rows, setRows] = useState<RunRow[]>([]);
  const [selectedRun, setSelectedRun] = useState<RunRow | null>(null);
  const [status, setStatus] = useState("Ready");

  async function refresh() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("Paste API key first");
      return;
    }
    setStatus("Loading runs...");
    try {
      const res = await listRuns(normalizedApiKey);
      setRows(res.runs);
      if (res.runs.length === 0) {
        setSelectedRun(null);
      }
      setStatus(`Loaded ${res.runs.length} runs`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to load runs");
    }
  }

  async function inspectRun(runId?: string) {
    const normalizedApiKey = apiKey.trim();
    if (!runId || !normalizedApiKey) return;
    setStatus(`Loading run ${runId}...`);
    try {
      const run = await getRun(normalizedApiKey, runId);
      setSelectedRun(run as RunRow);
      setStatus(`Loaded run ${runId}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to load run details");
    }
  }

  const payload = parseRunPayload(selectedRun?.resultJson ?? null);
  const activities = buildAgentActivities(payload);

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6">
        <h1 className="text-3xl font-bold">Workflow Runs</h1>
        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            className="h-10 flex-1 rounded-xl border border-slate-300 px-3"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="x-api-key"
          />
          <button className="rounded-xl bg-ink px-4 py-2 text-white" onClick={refresh}>
            Refresh
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Run ID</th>
                <th className="py-2">Buyer</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((run) => (
                <tr key={run.id} className="border-b border-slate-100">
                  <td className="py-2">{run.id}</td>
                  <td className="py-2">{run.buyerName ?? "-"}</td>
                  <td className="py-2">{run.status ?? "-"}</td>
                  <td className="py-2">
                    <button
                      className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold"
                      onClick={() => void inspectRun(run.id)}
                    >
                      View Agent Activity
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white/80 p-4">
          <h2 className="display-font text-xl font-bold">Agent Activity</h2>
          {!selectedRun && <p className="mt-2 text-sm text-slate-600">Pick a run to inspect what each agent did.</p>}

          {selectedRun && (
            <div className="mt-3">
              <p className="text-sm text-slate-700">
                <span className="font-semibold">Run:</span> {selectedRun.id} · <span className="font-semibold">Status:</span>{" "}
                {selectedRun.status ?? "-"}
              </p>

              {selectedRun.error && (
                <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">Error: {selectedRun.error}</p>
              )}

              {activities.length === 0 && (
                <p className="mt-3 text-sm text-slate-600">No structured activity yet. This run may still be queued/running.</p>
              )}

              {activities.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {activities.map((activity, index) => (
                    <li key={activity.key} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
                      <span className="font-semibold">{index + 1}. {activity.label}:</span> {activity.summary}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
