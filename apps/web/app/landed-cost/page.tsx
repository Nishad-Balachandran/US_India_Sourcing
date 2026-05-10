"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { getRun } from "../../lib/api";
import { loadBuyerWorkflowState, parseWorkflowInsights, requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

export default function LandedCostPage() {
  const [apiKey, setApiKey] = useState("");
  const [runId, setRunId] = useState("");
  const [status, setStatus] = useState("Load landed cost from workflow run or adjust manual values");
  const [unitPrice, setUnitPrice] = useState(1.12);
  const [quantity, setQuantity] = useState(10000);
  const [freight, setFreight] = useState(9200);
  const [dutyPercent, setDutyPercent] = useState(8.5);
  const [inspection, setInspection] = useState(900);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    setRunId(stored.runId);
  }, []);

  async function loadFromRun() {
    const normalizedApiKey = apiKey.trim();
    const normalizedRunId = runId.trim();
    if (!normalizedApiKey || !normalizedRunId) {
      setStatus("API key and run ID are required.");
      return;
    }

    if (!requireHumanApproval("Landed Cost", "Load and apply AI landed cost estimate")) {
      setStatus("Human approval required. Landed cost load cancelled.");
      return;
    }

    setStatus("Loading landed cost insight...");
    try {
      const run = await getRun(normalizedApiKey, normalizedRunId);
      const insights = parseWorkflowInsights(run.resultJson);
      if (insights.landedCostTotalUsd !== null && quantity > 0) {
        const modelUnitPrice = insights.landedCostTotalUsd / quantity;
        setUnitPrice(Number(modelUnitPrice.toFixed(4)));
        setFreight(0);
        setInspection(0);
        setDutyPercent(0);
        setStatus(`Loaded AI landed cost from run: $${insights.landedCostTotalUsd.toFixed(2)} total.`);
      } else {
        setStatus("No landed cost found in run output. Use manual estimator below.");
      }
      saveBuyerWorkflowState({ apiKey: normalizedApiKey, runId: normalizedRunId });
    } catch (error) {
      setStatus(error instanceof Error ? `Failed to load landed cost: ${error.message}` : "Failed to load landed cost");
    }
  }

  const total = useMemo(() => {
    const goods = unitPrice * quantity;
    const duty = (goods * dutyPercent) / 100;
    return goods + freight + duty + inspection;
  }, [dutyPercent, freight, inspection, quantity, unitPrice]);

  const perUnit = useMemo(() => total / Math.max(quantity, 1), [quantity, total]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Landed Cost Estimator</h1>
        <p className="mt-3 text-slate-700">Estimate total import cost before supplier award.</p>

        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={runId} onChange={(event) => setRunId(event.target.value)} placeholder="workflow run ID" />
          <button className="rounded-xl bg-ink px-4 py-2 text-white font-semibold" onClick={() => void loadFromRun()}>
            Load from Run
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Unit price (USD)
            <input className="h-11 rounded-xl border border-slate-300 px-3" type="number" value={unitPrice} onChange={(event) => setUnitPrice(Number(event.target.value))} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Quantity
            <input className="h-11 rounded-xl border border-slate-300 px-3" type="number" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Freight (USD)
            <input className="h-11 rounded-xl border border-slate-300 px-3" type="number" value={freight} onChange={(event) => setFreight(Number(event.target.value))} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Duty (%)
            <input className="h-11 rounded-xl border border-slate-300 px-3" type="number" value={dutyPercent} onChange={(event) => setDutyPercent(Number(event.target.value))} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Inspection (USD)
            <input className="h-11 rounded-xl border border-slate-300 px-3" type="number" value={inspection} onChange={(event) => setInspection(Number(event.target.value))} />
          </label>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-700">Estimated total landed cost</p>
          <p className="display-font text-3xl font-bold text-ink">${total.toFixed(2)}</p>
          <p className="mt-1 text-sm text-slate-700">Per unit landed cost: <span className="font-semibold">${perUnit.toFixed(3)}</span></p>
        </div>
      </section>
    </main>
  );
}
