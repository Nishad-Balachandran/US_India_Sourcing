"use client";

import Link from "next/link";
import type { Route } from "next";
import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import {
  loadBackendHumanApprovals,
  loadBuyerWorkflowState,
  recentHumanDecisions,
  type HumanDecision,
} from "../../lib/buyerWorkflowState";
import type { HumanApproval } from "../../lib/api";

type Step = {
  id: number;
  title: string;
  detail: string;
  href: Route;
  cta: string;
};

const steps: Step[] = [
  { id: 1, title: "Buyer signs up", detail: "Create buyer account and workspace profile.", href: "/buyer-signup", cta: "Open Buyer Signup" },
  {
    id: 2,
    title: "Buyer enters sourcing request",
    detail: "Example: I need 10,000 cotton tote bags delivered to Texas in 45 days.",
    href: "/rfq-creation",
    cta: "Enter Sourcing Request",
  },
  { id: 3, title: "AI asks missing questions", detail: "AI identifies incomplete specs and requests clarifications.", href: "/ai-missing-questions", cta: "Review Missing Questions" },
  { id: 4, title: "AI generates RFQ", detail: "System builds a structured RFQ draft from buyer intent.", href: "/ai-rfq-assistant", cta: "Generate RFQ" },
  { id: 5, title: "AI suggests matching suppliers", detail: "Suppliers are ranked by category fit and trust signals.", href: "/supplier-matching", cta: "View Supplier Matches" },
  { id: 6, title: "RFQ is sent to selected suppliers", detail: "Buyer confirms selected suppliers and dispatches RFQ.", href: "/rfq-dispatch", cta: "Send RFQ" },
  { id: 7, title: "Suppliers submit quotes", detail: "Supplier responses arrive with price, MOQ, and lead time.", href: "/supplier-quotes", cta: "View Incoming Quotes" },
  { id: 8, title: "AI compares quotes", detail: "Quote terms are normalized to support selection decisions.", href: "/quote-comparison", cta: "Compare Quotes" },
  { id: 9, title: "AI estimates landed cost", detail: "Platform estimates total landed cost including logistics components.", href: "/landed-cost", cta: "Estimate Landed Cost" },
  { id: 10, title: "AI flags compliance risks", detail: "Compliance blockers are highlighted for buyer review.", href: "/compliance-risks", cta: "Review Compliance Risks" },
  { id: 11, title: "Buyer shortlists supplier", detail: "Buyer marks preferred suppliers for sample or award.", href: "/shortlist-supplier" as Route, cta: "Shortlist Suppliers" },
  { id: 12, title: "Buyer requests sample or places order", detail: "Buyer chooses sample validation or moves to purchase order.", href: "/sample-or-order", cta: "Request Sample / Place Order" },
  {
    id: 13,
    title: "Platform manages payment, documents, shipment, and tracking",
    detail: "Execution layer handles trade ops post-award.",
    href: "/order-fulfillment",
    cta: "Open Fulfillment Console",
  },
];

export default function BuyerWorkflowPage() {
  const [completed, setCompleted] = useState<number[]>([]);
  const [decisions, setDecisions] = useState<HumanDecision[]>([]);
  const [backendApprovals, setBackendApprovals] = useState<HumanApproval[]>([]);
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    const autoCompleted: number[] = [];
    if (stored.apiKey) autoCompleted.push(1);
    if (stored.requestText) autoCompleted.push(2);
    if (Object.values(stored.missingAnswers).some((value) => value.trim().length > 0)) autoCompleted.push(3);
    if (stored.runId) {
      autoCompleted.push(4, 5, 7, 8, 9, 10);
    }
    if (stored.selectedSuppliers.length > 0) autoCompleted.push(6);
    if (stored.shortlistedSuppliers.length > 0) autoCompleted.push(11);
    if (stored.decisionAction && stored.decisionSupplier) {
      autoCompleted.push(12, 13);
    }
    setCompleted(Array.from(new Set(autoCompleted)));
    setDecisions(recentHumanDecisions(10));

    void loadBackendHumanApprovals(20).then((approvals) => setBackendApprovals(approvals));
  }, []);

  const progress = useMemo(() => `${completed.length}/${steps.length} completed`, [completed.length]);
  const nextStep = useMemo(() => steps.find((step) => !completed.includes(step.id)) ?? null, [completed]);

  function toggleStep(id: number) {
    setCompleted((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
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
        <p className="pill">Buyer Workflow</p>
        <h1 className="display-font mt-4 text-4xl font-bold">End-to-End Buyer Journey</h1>
        <p className="mt-3 max-w-3xl text-slate-700">Complete sourcing lifecycle from signup to post-order shipment tracking with AI support at each stage.</p>
        <p className="mt-3 inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-semibold text-slate-700">{progress}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "all" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("all")}>All</button>
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "completed" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("completed")}>Completed</button>
          <button className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "pending" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`} onClick={() => setFilter("pending")}>Pending</button>
        </div>

        {nextStep && (
          <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            Next recommended action: <span className="font-semibold">Step {nextStep.id} - {nextStep.title}</span>
            <Link href={nextStep.href} className="ml-2 rounded-lg border border-blue-300 bg-white px-2 py-1 text-xs font-semibold">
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

                  <div className="flex flex-wrap items-center gap-2">
                    <Link href={step.href} className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:border-coral">
                      {step.cta}
                    </Link>
                    <button
                      className={`rounded-xl px-4 py-2 text-sm font-semibold ${done ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                      onClick={() => toggleStep(step.id)}
                    >
                      {done ? "Completed" : "Mark Complete"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="display-font text-xl font-bold">Human-in-the-Loop Audit</h2>
          <p className="mt-1 text-sm text-slate-700">All workflow actions require explicit human approval and are logged below.</p>
          {decisions.length === 0 && (
            <p className="mt-3 text-sm text-slate-600">No approvals recorded yet. Execute a workflow action to create an audit record.</p>
          )}
          {decisions.length > 0 && (
            <ul className="mt-3 space-y-2">
              {decisions.map((decision) => (
                <li key={decision.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                  <p className="font-semibold">{decision.workflow}: {decision.action}</p>
                  <p className="text-xs text-slate-500">{new Date(decision.timestamp).toLocaleString()} · Reviewer: {decision.reviewer} ({decision.reviewerRole}) · {decision.approved ? "Approved" : "Rejected"}</p>
                  <p className="mt-1">Note: {decision.note}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-600">Backend Approval Ledger</h3>
              <button
                className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold"
                onClick={() => void loadBackendHumanApprovals(20).then((approvals) => setBackendApprovals(approvals))}
              >
                Refresh Ledger
              </button>
            </div>
            {backendApprovals.length === 0 && (
              <p className="mt-2 text-sm text-slate-600">No backend approvals loaded yet (missing API key or no records).</p>
            )}
            {backendApprovals.length > 0 && (
              <ul className="mt-2 space-y-2">
                {backendApprovals.map((approval) => (
                  <li key={approval.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
                    <p className="font-semibold">{approval.workflow}: {approval.action}</p>
                    <p className="text-xs text-slate-500">{new Date(approval.createdAt).toLocaleString()} · Reviewer: {approval.reviewerName} ({approval.reviewerRole}) · {approval.approved ? "Approved" : "Rejected"}</p>
                    <p className="mt-1">Note: {approval.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
