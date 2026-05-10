"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState, saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type Update = {
  id: string;
  stage: string;
  note: string;
  at: string;
};

export default function SupplierProductionStatusPage() {
  const [stage, setStage] = useState("Production started");
  const [note, setNote] = useState("");
  const [updates, setUpdates] = useState<Update[]>([]);
  const [status, setStatus] = useState("Post production and shipping milestones");

  function postUpdate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim()) {
      setStatus("Update note is required.");
      return;
    }
    if (!requireHumanApproval("Production/Shipping Status", "Post supplier milestone update")) {
      setStatus("Human approval required. Status update not posted.");
      return;
    }
    const row: Update = {
      id: `UPD-${Date.now()}`,
      stage,
      note: note.trim(),
      at: new Date().toLocaleString(),
    };
    const next = [row, ...updates];
    setUpdates(next);
    setNote("");
    const current = loadSupplierWorkflowState();
    saveSupplierWorkflowState({ productionStatusUpdates: current.productionStatusUpdates + 1 });
    setStatus("Milestone update posted.");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Production & Shipping Status</h1>

        <form className="mt-6 grid gap-3" onSubmit={postUpdate}>
          <select className="h-11 rounded-xl border border-slate-300 px-3" value={stage} onChange={(e) => setStage(e.target.value)}>
            <option>Production started</option>
            <option>Production completed</option>
            <option>Quality inspection done</option>
            <option>Shipment booked</option>
            <option>In transit</option>
            <option>Delivered</option>
          </select>
          <textarea className="min-h-[100px] rounded-xl border border-slate-300 px-3 py-2" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Milestone details for buyer visibility" />
          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 text-white font-semibold" type="submit">Post Update</button>
        </form>

        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <ul className="mt-4 space-y-2">
          {updates.map((update) => (
            <li key={update.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">{update.stage}</p>
              <p className="mt-1">{update.note}</p>
              <p className="mt-1 text-xs text-slate-500">{update.at}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
