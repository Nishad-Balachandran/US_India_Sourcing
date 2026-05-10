"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { loadBuyerWorkflowState, requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

export default function SampleOrOrderPage() {
  const [action, setAction] = useState<"sample" | "order">("sample");
  const [supplier, setSupplier] = useState("Surat Cotton Works");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("Choose sample request or order placement");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    if (stored.decisionAction === "sample" || stored.decisionAction === "order") {
      setAction(stored.decisionAction);
    }
    if (stored.decisionSupplier) {
      setSupplier(stored.decisionSupplier);
    } else if (stored.shortlistedSuppliers.length > 0) {
      setSupplier(stored.shortlistedSuppliers[0]);
    }
    if (stored.decisionNotes) {
      setNotes(stored.decisionNotes);
    }
  }, []);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supplier.trim()) {
      setStatus("Select supplier first.");
      return;
    }
    if (!requireHumanApproval("Sample or Order", `Confirm ${action} decision for supplier`)) {
      setStatus("Human approval required. Decision not saved.");
      return;
    }
    saveBuyerWorkflowState({
      decisionAction: action,
      decisionSupplier: supplier.trim(),
      decisionNotes: notes.trim(),
    });
    setStatus(action === "sample" ? `Sample request sent to ${supplier}.` : `Order placed with ${supplier}.`);
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Sample or Order Decision</h1>

        <form className="mt-6 grid gap-4" onSubmit={submit}>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Action
            <select className="h-11 rounded-xl border border-slate-300 px-3" value={action} onChange={(event) => setAction(event.target.value as "sample" | "order")}>
              <option value="sample">Request sample</option>
              <option value="order">Place order</option>
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Supplier
            <input className="h-11 rounded-xl border border-slate-300 px-3" value={supplier} onChange={(event) => setSupplier(event.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-slate-700">Notes
            <textarea className="min-h-[110px] rounded-xl border border-slate-300 px-3 py-2" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Sample specs or PO remarks" />
          </label>
          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 text-white font-semibold" type="submit">Confirm</button>
        </form>

        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
