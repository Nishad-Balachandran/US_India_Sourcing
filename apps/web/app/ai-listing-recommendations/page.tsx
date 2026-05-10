"use client";

import { useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState, saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function AiListingRecommendationsPage() {
  const [title, setTitle] = useState("Organic Cotton Tote Bag - 12oz");
  const [description, setDescription] = useState("Eco-friendly cotton tote for retail and promotions");
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [status, setStatus] = useState("Generate AI listing optimization suggestions");

  const qualityScore = useMemo(() => Math.min(100, 50 + recommendations.length * 10), [recommendations.length]);

  function generate() {
    if (!requireHumanApproval("AI Listing Recommendations", "Generate listing optimization advice")) {
      setStatus("Human approval required. Recommendations not generated.");
      return;
    }
    const next = [
      "Add GSM, handle length, and stitching type in title block.",
      "Include MOQ tiers and lead-time ranges for faster buyer qualification.",
      "Attach certification tags (GOTS, ISO 9001) in the first 2 lines.",
      "Add packaging and logo customization options to reduce clarification cycles.",
      "Include production capacity per month for enterprise buyers.",
    ];
    setRecommendations(next);
    saveSupplierWorkflowState({ listingRecommendationsGenerated: true });
    setStatus("AI recommendations generated and saved in supplier workflow.");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">AI Listing Recommendations</h1>
        <p className="mt-3 text-slate-700">Improve product listing quality and conversion score before responding to RFQs.</p>

        <div className="mt-5 grid gap-3">
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Listing title" />
          <textarea className="min-h-[100px] rounded-xl border border-slate-300 px-3 py-2" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Listing description" />
          <button className="w-fit rounded-xl bg-coral px-4 py-2 text-sm font-semibold text-white" onClick={generate}>Generate Recommendations</button>
        </div>

        <p className="mt-4 text-sm text-slate-700">Listing quality score: <span className="font-semibold">{qualityScore}/100</span></p>
        <p className="mt-2 text-sm text-slate-600">{status}</p>

        {recommendations.length > 0 && (
          <ul className="mt-4 space-y-2">
            {recommendations.map((item) => (
              <li key={item} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">{item}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
