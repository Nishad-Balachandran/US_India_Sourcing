"use client";

import Link from "next/link";
import type { Route } from "next";
import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { loadSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type Step = {
  id: number;
  title: string;
  detail: string;
  href: Route;
  cta: string;
};

const steps: Step[] = [
  { id: 1, title: "Supplier signs up", detail: "Create supplier account for marketplace onboarding.", href: "/supplier-signup", cta: "Open Supplier Signup" },
  { id: 2, title: "Supplier uploads business details", detail: "Upload company profile, export markets, and certifications.", href: "/supplier-profile", cta: "Upload Business Details" },
  { id: 3, title: "Platform verifies supplier", detail: "Admin verification confirms supplier trust and readiness.", href: "/supplier-verification", cta: "Check Verification" },
  { id: 4, title: "Supplier creates product catalog", detail: "Publish products, MOQ, and lead times.", href: "/product-catalog", cta: "Manage Catalog" },
  { id: 5, title: "AI recommends better listings", detail: "AI suggests stronger listing language and missing fields.", href: "/ai-listing-recommendations", cta: "Get AI Listing Advice" },
  { id: 6, title: "Supplier receives RFQs", detail: "Review incoming RFQs from buyer requests.", href: "/supplier-rfqs", cta: "View RFQ Inbox" },
  { id: 7, title: "AI helps prepare quote", detail: "Use AI assistant to draft a complete quote response.", href: "/ai-quote-assistant", cta: "Prepare AI Quote" },
  { id: 8, title: "Supplier negotiates with buyer", detail: "Discuss pricing, terms, and delivery in chat.", href: "/buyer-supplier-chat", cta: "Open Negotiation Chat" },
  { id: 9, title: "Supplier receives order", detail: "Order confirmation is received and tracked.", href: "/supplier-orders", cta: "View Orders" },
  { id: 10, title: "Supplier uploads documents", detail: "Upload invoice, packing list, and compliance docs.", href: "/supplier-documents", cta: "Upload Documents" },
  { id: 11, title: "Supplier updates production/shipping status", detail: "Post production and shipment milestones to buyer.", href: "/supplier-production-status", cta: "Update Status" },
];

export default function SupplierWorkflowPage() {
  const [completed, setCompleted] = useState<number[]>([]);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");

  useEffect(() => {
    const s = loadSupplierWorkflowState();
    const auto: number[] = [];
    if (s.supplierName && s.supplierEmail) auto.push(1);
    if (s.businessDetailsUploaded) auto.push(2);
    if (s.verificationStatus === "verified") auto.push(3);
    if (s.catalogItems > 0) auto.push(4);
    if (s.listingRecommendationsGenerated) auto.push(5);
    if (s.rfqInboxCount > 0) auto.push(6);
    if (s.quotePrepared) auto.push(7);
    if (s.negotiationActive) auto.push(8);
    if (s.orderId) auto.push(9);
    if (s.documentsUploaded > 0) auto.push(10);
    if (s.productionStatusUpdates > 0) auto.push(11);
    setCompleted(Array.from(new Set(auto)));
  }, []);

  const progress = useMemo(() => `${completed.length}/${steps.length} completed`, [completed.length]);
  const nextStep = useMemo(() => steps.find((step) => !completed.includes(step.id)) ?? null, [completed]);

  function toggleStep(id: number) {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  function isVisible(done: boolean) {
    if (filter === "completed") return done;
    if (filter === "pending") return !done;
    return true;
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Supplier Workflow</p>
        <h1 className="display-font mt-4 text-4xl font-bold">End-to-End Supplier Journey</h1>
        <p className="mt-3 max-w-3xl text-slate-700">From onboarding to order fulfillment updates, with AI and human approvals across each milestone.</p>
        <p className="mt-3 inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-700">{progress}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "all" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("all")}>All</button>
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "completed" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("completed")}>Completed</button>
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "pending" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("pending")}>Pending</button>
        </div>

        {nextStep && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            Next recommended action: <span className="font-semibold">Step {nextStep.id} - {nextStep.title}</span>
            <Link href={nextStep.href} className="ml-2 rounded-lg border border-emerald-300 bg-white px-2 py-1 text-xs font-semibold">
              Open
            </Link>
          </div>
        )}

        <div className="mt-6 grid gap-3">
          {steps.map((step) => {
            const done = completed.includes(step.id);
            if (!isVisible(done)) return null;
            return (
              <article key={step.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">Step {step.id}</p>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">{step.title}</h2>
                    <p className="mt-1 text-sm text-slate-700">{step.detail}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link href={step.href} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-coral">
                      {step.cta}
                    </Link>
                    <button className={`rounded-xl px-4 py-2 text-sm font-semibold ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`} onClick={() => toggleStep(step.id)}>
                      {done ? "Completed" : "Mark Complete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
