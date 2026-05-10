"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function QuoteSubmissionPage() {
  const [unitPrice, setUnitPrice] = useState("");
  const [moq, setMoq] = useState("");
  const [leadTime, setLeadTime] = useState("");
  const [status, setStatus] = useState("Prepare quote response");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unitPrice.trim() || !moq.trim()) {
      setStatus("Unit price and MOQ are required.");
      return;
    }
    if (!requireHumanApproval("Quote Submission", "Submit supplier quote")) {
      setStatus("Human approval required. Quote not submitted.");
      return;
    }
    saveSupplierWorkflowState({ quotePrepared: true });
    setStatus("Quote submitted in UI scaffold. Connect to quote API endpoint next.");
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Quote Submission</h1>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Unit price (USD)" value={unitPrice} onChange={(event) => setUnitPrice(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="MOQ" value={moq} onChange={(event) => setMoq(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Lead time" value={leadTime} onChange={(event) => setLeadTime(event.target.value)} />
          <button className="w-fit rounded-xl bg-coral px-5 py-2.5 font-semibold text-white" type="submit">Submit quote</button>
        </form>
        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
