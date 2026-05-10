"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun } from "../../lib/api";
import { loadBuyerWorkflowState } from "../../lib/buyerWorkflowState";

const baseTimeline = [
  { stage: "Payment", status: "Milestone payment initiated" },
  { stage: "Trade Documents", status: "Commercial invoice and packing list generated" },
  { stage: "Shipment", status: "Container booking confirmed" },
  { stage: "Tracking", status: "In transit to Texas hub" },
];

export default function OrderFulfillmentPage() {
  const [runStatus, setRunStatus] = useState("unknown");
  const [decision, setDecision] = useState("No buyer decision saved yet.");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    if (stored.decisionAction && stored.decisionSupplier) {
      setDecision(
        stored.decisionAction === "sample"
          ? `Sample requested from ${stored.decisionSupplier}.`
          : `Order placed with ${stored.decisionSupplier}.`,
      );
    }

    const normalizedApiKey = stored.apiKey.trim();
    const normalizedRunId = stored.runId.trim();
    if (!normalizedApiKey || !normalizedRunId) return;

    void getRun(normalizedApiKey, normalizedRunId)
      .then((run) => setRunStatus(run.status || "unknown"))
      .catch(() => setRunStatus("unavailable"));
  }, []);

  const timeline = [
    { stage: "Workflow Run", status: `Current run status: ${runStatus}` },
    ...baseTimeline,
  ];

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Order Fulfillment Console</h1>
        <p className="mt-3 text-slate-700">Manage payment, documents, shipment, and tracking after supplier award.</p>
        <p className="mt-2 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{decision}</p>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {timeline.map((entry) => (
            <article key={entry.stage} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{entry.stage}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{entry.status}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
