"use client";

import Link from "next/link";
import type { Route } from "next";
import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { listDeadLetterQueue, listHumanApprovals, listRuns } from "../../lib/api";
import { loadBuyerWorkflowState } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type StepNode = {
  key: string;
  number: number;
  title: string;
  detail: string;
  href: Route;
};

type FilterMode = "all" | "completed" | "pending";

const buyerSteps: StepNode[] = [
  { key: "b1", number: 1, title: "Buyer signs up", detail: "Create buyer account and workspace profile.", href: "/buyer-signup" },
  { key: "b2", number: 2, title: "Buyer enters sourcing request", detail: "Capture quantity, delivery, and product requirements.", href: "/rfq-creation" },
  { key: "b3", number: 3, title: "AI asks missing questions", detail: "Collect missing fields for a complete RFQ.", href: "/ai-missing-questions" },
  { key: "b4", number: 4, title: "AI generates RFQ", detail: "Generate structured RFQ draft and workflow trigger.", href: "/ai-rfq-assistant" },
  { key: "b5", number: 5, title: "AI suggests matching suppliers", detail: "Rank suppliers by fit and trust score.", href: "/supplier-matching" },
  { key: "b6", number: 6, title: "RFQ dispatch", detail: "Send RFQ to selected suppliers.", href: "/rfq-dispatch" },
  { key: "b7", number: 7, title: "Suppliers submit quotes", detail: "Ingest supplier quotes and response data.", href: "/supplier-quotes" },
  { key: "b8", number: 8, title: "AI compares quotes", detail: "Normalize and compare commercial terms.", href: "/quote-comparison" },
  { key: "b9", number: 9, title: "AI estimates landed cost", detail: "Compute total landed cost for decision support.", href: "/landed-cost" },
  { key: "b10", number: 10, title: "AI flags compliance risks", detail: "Highlight risks and required actions.", href: "/compliance-risks" },
  { key: "b11", number: 11, title: "Buyer shortlists supplier", detail: "Mark finalists for order/sample.", href: "/shortlist-supplier" as Route },
  { key: "b12", number: 12, title: "Sample or order", detail: "Choose sample validation or place order.", href: "/sample-or-order" },
  { key: "b13", number: 13, title: "Fulfillment and tracking", detail: "Payment, docs, shipment, and tracking.", href: "/order-fulfillment" },
];

const supplierSteps: StepNode[] = [
  { key: "s1", number: 1, title: "Supplier signs up", detail: "Create supplier account and identity profile.", href: "/supplier-signup" },
  { key: "s2", number: 2, title: "Upload business details", detail: "Upload company, capacity, and certifications.", href: "/supplier-profile" },
  { key: "s3", number: 3, title: "Platform verifies supplier", detail: "Admin and policy checks for trust status.", href: "/supplier-verification" },
  { key: "s4", number: 4, title: "Create product catalog", detail: "Publish SKUs, MOQ, and lead times.", href: "/product-catalog" },
  { key: "s5", number: 5, title: "AI listing recommendations", detail: "Improve listing quality with AI guidance.", href: "/ai-listing-recommendations" },
  { key: "s6", number: 6, title: "Receive RFQs", detail: "Open and triage buyer RFQs.", href: "/supplier-rfqs" },
  { key: "s7", number: 7, title: "AI quote assistant", detail: "Generate quote draft and prepare response.", href: "/ai-quote-assistant" },
  { key: "s8", number: 8, title: "Negotiate with buyer", detail: "Align on price, terms, and schedule.", href: "/buyer-supplier-chat" },
  { key: "s9", number: 9, title: "Receive order", detail: "Accept and activate order execution.", href: "/supplier-orders" },
  { key: "s10", number: 10, title: "Upload documents", detail: "Submit invoice, packing list, and compliance docs.", href: "/supplier-documents" },
  { key: "s11", number: 11, title: "Production and shipping updates", detail: "Post milestone updates to buyer.", href: "/supplier-production-status" },
];

const adminSteps: StepNode[] = [
  { key: "a1", number: 1, title: "Workflow control tower", detail: "Monitor global ops and access role dashboards.", href: "/admin-dashboard" },
  { key: "a2", number: 2, title: "Supplier verification queue", detail: "Approve/reject supplier onboarding quality.", href: "/admin-supplier-verification" },
  { key: "a3", number: 3, title: "Workflow run monitor", detail: "Inspect active and historical workflow runs.", href: "/runs" },
  { key: "a4", number: 4, title: "Dead-letter queue triage", detail: "Investigate and recover failed runs.", href: "/dlq" },
  { key: "a5", number: 5, title: "Human approval governance", detail: "Audit policy approvals attached to workflow triggers.", href: "/buyer-workflow" },
  { key: "a6", number: 6, title: "Supplier trust status review", detail: "Review supplier verification states and readiness.", href: "/supplier-verification" },
];

function StepCard({
  label,
  color,
  step,
  complete,
}: {
  label: string;
  color: string;
  step: StepNode;
  complete: boolean;
}) {
  return (
    <article className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`text-xs font-semibold uppercase tracking-[0.12em] ${color}`}>{label} step {step.number}</p>
          <h3 className="mt-1 text-base font-bold text-slate-900">{step.title}</h3>
          <p className="mt-1 text-sm text-slate-700">{step.detail}</p>
        </div>
        <span
          className={`rounded-full px-2 py-1 text-xs font-semibold ${complete ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}
        >
          {complete ? "Complete" : "Pending"}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <Link
          href={step.href}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-coral"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

export default function AdminWorkflowChartPage() {
  const [apiKey, setApiKey] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [buyerComplete, setBuyerComplete] = useState<number[]>([]);
  const [supplierComplete, setSupplierComplete] = useState<number[]>([]);
  const [adminComplete, setAdminComplete] = useState<number[]>([1]);
  const [runsCount, setRunsCount] = useState(0);
  const [dlqCount, setDlqCount] = useState(0);
  const [approvalsCount, setApprovalsCount] = useState(0);
  const [adminStatus, setAdminStatus] = useState("Paste x-api-key and refresh admin metrics.");
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const buyer = loadBuyerWorkflowState();
    setApiKey(buyer.apiKey);

    const buyerDone: number[] = [];
    if (buyer.apiKey) buyerDone.push(1);
    if (buyer.requestText) buyerDone.push(2);
    if (Object.values(buyer.missingAnswers).some((value) => value.trim().length > 0)) buyerDone.push(3);
    if (buyer.runId) buyerDone.push(4, 5, 7, 8, 9, 10);
    if (buyer.selectedSuppliers.length > 0) buyerDone.push(6);
    if (buyer.shortlistedSuppliers.length > 0) buyerDone.push(11);
    if (buyer.decisionAction && buyer.decisionSupplier) buyerDone.push(12, 13);
    setBuyerComplete(Array.from(new Set(buyerDone)));

    const supplier = loadSupplierWorkflowState();
    const supplierDone: number[] = [];
    if (supplier.supplierName && supplier.supplierEmail) supplierDone.push(1);
    if (supplier.businessDetailsUploaded) supplierDone.push(2);
    if (supplier.verificationStatus === "verified") supplierDone.push(3);
    if (supplier.catalogItems > 0) supplierDone.push(4);
    if (supplier.listingRecommendationsGenerated) supplierDone.push(5);
    if (supplier.rfqInboxCount > 0) supplierDone.push(6);
    if (supplier.quotePrepared) supplierDone.push(7);
    if (supplier.negotiationActive) supplierDone.push(8);
    if (supplier.orderId) supplierDone.push(9);
    if (supplier.documentsUploaded > 0) supplierDone.push(10);
    if (supplier.productionStatusUpdates > 0) supplierDone.push(11);
    setSupplierComplete(Array.from(new Set(supplierDone)));

    const adminDone = [1];
    if (supplier.verificationStatus !== "pending") {
      adminDone.push(2, 6);
    }
    setAdminComplete(Array.from(new Set(adminDone)));
  }, []);

  const buyerProgress = useMemo(() => `${buyerComplete.length}/${buyerSteps.length}`, [buyerComplete.length]);
  const supplierProgress = useMemo(() => `${supplierComplete.length}/${supplierSteps.length}`, [supplierComplete.length]);
  const adminProgress = useMemo(() => `${adminComplete.length}/${adminSteps.length}`, [adminComplete.length]);

  function isVisible(complete: boolean) {
    if (filter === "completed") return complete;
    if (filter === "pending") return !complete;
    return true;
  }

  async function refreshAdminMetrics() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setAdminStatus("x-api-key is required to load admin metrics.");
      return;
    }

    setIsRefreshing(true);
    try {
      const [runsRes, dlqRes, approvalsRes] = await Promise.all([
        listRuns(normalizedApiKey),
        listDeadLetterQueue(normalizedApiKey),
        listHumanApprovals(normalizedApiKey, 50),
      ]);

      const nextRuns = runsRes.runs.length;
      const nextDlq = dlqRes.deadLetterRuns.length;
      const nextApprovals = approvalsRes.approvals.length;

      setRunsCount(nextRuns);
      setDlqCount(nextDlq);
      setApprovalsCount(nextApprovals);

      const done = new Set(adminComplete);
      done.add(1);
      done.add(3);
      done.add(4);
      if (nextApprovals > 0) done.add(5);
      setAdminComplete(Array.from(done));

      setAdminStatus(`Admin metrics loaded: ${nextRuns} runs, ${nextDlq} DLQ entries, ${nextApprovals} approvals.`);
    } catch (error) {
      setAdminStatus(error instanceof Error ? `Admin metrics load failed: ${error.message}` : "Admin metrics load failed");
    } finally {
      setIsRefreshing(false);
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <DashboardNav />

      <section className="card p-6 md:p-8">
        <p className="pill">Admin Workflow Chart</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Unified Buyer, Supplier, and Admin Workflow Map</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          This chart links all workflows and dependencies. Use each View Details button to drill into operational pages.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            Buyer progress: {buyerProgress}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            Supplier progress: {supplierProgress}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700">
            Admin progress: {adminProgress}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            className="h-11 rounded-xl border border-slate-300 px-3"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="x-api-key for admin metrics"
          />
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
            <button
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "all" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`}
              onClick={() => setFilter("all")}
            >
              All
            </button>
            <button
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "completed" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`}
              onClick={() => setFilter("completed")}
            >
              Completed
            </button>
            <button
              className={`rounded-lg px-3 py-1 text-xs font-semibold ${filter === "pending" ? "bg-ink text-white" : "bg-slate-100 text-slate-700"}`}
              onClick={() => setFilter("pending")}
            >
              Pending
            </button>
          </div>
          <button
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold disabled:opacity-50"
            onClick={refreshAdminMetrics}
            disabled={isRefreshing}
          >
            {isRefreshing ? "Refreshing..." : "Refresh Admin Metrics"}
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-600">{adminStatus}</p>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="display-font text-2xl font-bold">Interactive Workflow Lanes</h2>
          <p className="mt-1 text-sm text-slate-700">Compact chart view. Click any button to jump to detailed pages.</p>

          <div className="mt-4 space-y-3">
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-blue-700">Buyer lane</p>
              <div className="flex min-w-max items-center gap-2">
                {buyerSteps.map((step, index) => (
                  <div key={step.key} className="flex items-center gap-2">
                    <Link
                      href={step.href}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${buyerComplete.includes(step.number) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-700"}`}
                    >
                      B{step.number}
                    </Link>
                    {index < buyerSteps.length - 1 && <span className="text-slate-400">-&gt;</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-emerald-700">Supplier lane</p>
              <div className="flex min-w-max items-center gap-2">
                {supplierSteps.map((step, index) => (
                  <div key={step.key} className="flex items-center gap-2">
                    <Link
                      href={step.href}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${supplierComplete.includes(step.number) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-700"}`}
                    >
                      S{step.number}
                    </Link>
                    {index < supplierSteps.length - 1 && <span className="text-slate-400">-&gt;</span>}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-amber-700">Admin lane</p>
              <div className="flex min-w-max items-center gap-2">
                {adminSteps.map((step, index) => (
                  <div key={step.key} className="flex items-center gap-2">
                    <Link
                      href={step.href}
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${adminComplete.includes(step.number) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-700"}`}
                    >
                      A{step.number}
                    </Link>
                    {index < adminSteps.length - 1 && <span className="text-slate-400">-&gt;</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
            Runs: {runsCount}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
            Dead-letter queue: {dlqCount}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
            Human approvals: {approvalsCount}
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <section>
            <h2 className="display-font text-2xl font-bold text-slate-900">Buyer Workflow</h2>
            <div className="mt-4 grid gap-3">
              {buyerSteps
                .filter((step) => isVisible(buyerComplete.includes(step.number)))
                .map((step) => (
                <StepCard
                  key={step.key}
                  label="Buyer"
                  color="text-blue-700"
                  step={step}
                  complete={buyerComplete.includes(step.number)}
                />
                ))}
            </div>
          </section>

          <section>
            <h2 className="display-font text-2xl font-bold text-slate-900">Supplier Workflow</h2>
            <div className="mt-4 grid gap-3">
              {supplierSteps
                .filter((step) => isVisible(supplierComplete.includes(step.number)))
                .map((step) => (
                <StepCard
                  key={step.key}
                  label="Supplier"
                  color="text-emerald-700"
                  step={step}
                  complete={supplierComplete.includes(step.number)}
                />
                ))}
            </div>
          </section>

          <section>
            <h2 className="display-font text-2xl font-bold text-slate-900">Admin Workflow</h2>
            <div className="mt-4 grid gap-3">
              {adminSteps
                .filter((step) => isVisible(adminComplete.includes(step.number)))
                .map((step) => (
                <StepCard
                  key={step.key}
                  label="Admin"
                  color="text-amber-700"
                  step={step}
                  complete={adminComplete.includes(step.number)}
                />
                ))}
            </div>
          </section>
        </div>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <h2 className="display-font text-2xl font-bold">Cross-Workflow Links</h2>
          <p className="mt-1 text-sm text-slate-700">These links show handoffs between buyer, supplier, and admin flows.</p>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">Buyer RFQ Dispatch -&gt; Supplier RFQ Inbox</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/rfq-dispatch" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Buyer Step 6</Link>
                <Link href="/supplier-rfqs" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Step 6</Link>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">Supplier Quote Draft -&gt; Buyer Quote Review</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/ai-quote-assistant" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Step 7</Link>
                <Link href="/supplier-quotes" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Buyer Step 7</Link>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">Admin Verification -&gt; Supplier Trust Status</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/admin-supplier-verification" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Admin Step 2</Link>
                <Link href="/supplier-verification" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Step 3</Link>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <p className="font-semibold">Order/Fulfillment -&gt; Supplier Documents and Milestones</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Link href="/order-fulfillment" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Buyer Step 13</Link>
                <Link href="/supplier-documents" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Step 10</Link>
                <Link href="/supplier-production-status" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Step 11</Link>
              </div>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}