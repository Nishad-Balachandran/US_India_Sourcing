import { MetricCard } from "../components/MetricCard";
import { ApiStatusCard } from "../components/ApiStatusCard";
import { ControlPanel } from "../components/ControlPanel";
import { DashboardNav } from "../components/DashboardNav";
import { RoleChatWindow } from "../components/RoleChatWindow";
import { health } from "../lib/api";
import Link from "next/link";

export default async function Page() {
  const api = await health().catch(() => ({ status: "down", service: "api" }));

  return (
    <main className="mx-auto max-w-6xl px-6 py-8 md:py-12">
      <DashboardNav />

      <section className="card hero-grid overflow-hidden p-8 md:p-12 animate-rise">
        <div className="flex flex-wrap items-center gap-2">
          <span className="pill">huhu.com</span>
          <span className="pill">15 AI Agents</span>
          <span className="pill">Trust-First Trade</span>
        </div>

        <h1 className="display-font mt-5 text-4xl md:text-6xl font-bold leading-tight">
          Seamless AI Sourcing
          <span className="block text-coral">for Buyers and Suppliers</span>
        </h1>

        <p className="mt-5 max-w-3xl text-slate-700 text-lg">
          huhu.com gives buyers a guided sourcing cockpit and gives suppliers a growth cockpit,
          connected by one agentic workflow from discovery to reorder with compliance, risk, and shipment control built in.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/buyer-workflow" className="rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Start Buyer Workflow</Link>
          <Link href="/supplier-workflow" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800">Start Supplier Workflow</Link>
          <Link href="/admin-workflow-chart" className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800">Open Admin Workflow Chart</Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-300/60 bg-white/75 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coral">Buyer Workspace</p>
            <h3 className="mt-2 display-font text-xl font-bold">Find, compare, negotiate, and ship with confidence</h3>
            <p className="mt-2 text-sm text-slate-600">Smart RFQs, quote normalization, supplier risk scoring, landed cost and compliance checks in one flow.</p>
          </article>
          <article className="rounded-2xl border border-slate-300/60 bg-white/75 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coral">Supplier Workspace</p>
            <h3 className="mt-2 display-font text-xl font-bold">Respond faster, win better margins, build trust history</h3>
            <p className="mt-2 text-sm text-slate-600">AI-assisted response quality, dispute readiness, document quality, and growth recommendations for repeat orders.</p>
          </article>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <ApiStatusCard initialStatus={api.status} delay="90ms" />
        <MetricCard label="Agents" value="15" delay="140ms" />
        <MetricCard label="Region Focus" value="US-India" delay="190ms" />
      </section>

      <section className="mt-8 card p-6">
        <h2 className="display-font text-2xl font-bold">Get Started in 3 Steps</h2>
        <p className="mt-2 text-sm text-slate-600">Designed for first-time users to get value quickly, following procurement UX best practices.</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Step 1</p>
            <h3 className="mt-1 font-bold text-slate-900">Set up role workspace</h3>
            <p className="mt-1 text-sm text-slate-600">Choose buyer, supplier, or admin path and create profile context.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/buyer-signup" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Buyer</Link>
              <Link href="/supplier-signup" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier</Link>
            </div>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Step 2</p>
            <h3 className="mt-1 font-bold text-slate-900">Run guided workflow</h3>
            <p className="mt-1 text-sm text-slate-600">Follow step-by-step cards with explicit approvals and context-aware actions.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/buyer-workflow" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Buyer Flow</Link>
              <Link href="/supplier-workflow" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Supplier Flow</Link>
            </div>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">Step 3</p>
            <h3 className="mt-1 font-bold text-slate-900">Monitor and optimize</h3>
            <p className="mt-1 text-sm text-slate-600">Track runs, DLQ, and approvals in one admin chart to reduce operational blind spots.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/admin-workflow-chart" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Admin Chart</Link>
              <Link href="/runs" className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold">Runs</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4">
        {[
          "1. Sourcing Copilot",
          "2. Supplier Discovery",
          "3. RFQ + Quotes",
          "4. Negotiation Guardrails",
          "5. Risk + Compliance",
          "6. Sample + Inspection",
          "7. Trade Docs + Shipment",
          "8. Dispute + Reorder",
        ].map((step) => (
          <div key={step} className="card p-4 text-sm font-semibold text-slate-700">
            {step}
          </div>
        ))}
      </section>

      <ControlPanel />
      <RoleChatWindow />
    </main>
  );
}
