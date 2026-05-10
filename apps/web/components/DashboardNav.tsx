import Link from "next/link";
import type { Route } from "next";

const primaryLinks: Array<{ href: Route; label: string }> = [
  { href: "/", label: "Home" },
  { href: "/for-buyers", label: "For Buyers" },
  { href: "/buyer-workflow", label: "Buyer Workflow" },
  { href: "/for-suppliers", label: "For Suppliers" },
  { href: "/supplier-workflow", label: "Supplier Workflow" },
  { href: "/categories", label: "Categories" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/ai-sourcing-agent", label: "AI Sourcing Agent" },
  { href: "/supplier-verification", label: "Supplier Verification" },
  { href: "/pricing", label: "Pricing" },
  { href: "/login", label: "Login" },
  { href: "/buyer-dashboard", label: "Buyer Dashboard" },
  { href: "/supplier-dashboard", label: "Supplier Dashboard" },
  { href: "/admin-dashboard", label: "Admin Dashboard" },
  { href: "/admin-workflow-chart", label: "Workflow Chart" },
];

const workflowLinks: Array<{ href: Route; label: string }> = [
  { href: "/buyer-signup", label: "Buyer Signup" },
  { href: "/ai-missing-questions", label: "AI Missing Questions" },
  { href: "/supplier-signup", label: "Supplier Signup" },
  { href: "/supplier-profile", label: "Supplier Profile" },
  { href: "/supplier-rfqs", label: "Supplier RFQs" },
  { href: "/ai-quote-assistant", label: "AI Quote Assistant" },
  { href: "/ai-listing-recommendations", label: "AI Listing Recommendations" },
  { href: "/supplier-orders", label: "Supplier Orders" },
  { href: "/supplier-documents", label: "Supplier Documents" },
  { href: "/supplier-production-status", label: "Production Status" },
  { href: "/product-catalog", label: "Product Catalog" },
  { href: "/rfq-creation", label: "RFQ Creation" },
  { href: "/rfq-dispatch", label: "RFQ Dispatch" },
  { href: "/ai-rfq-assistant", label: "AI RFQ Assistant" },
  { href: "/supplier-matching", label: "Supplier Matching" },
  { href: "/quote-submission", label: "Quote Submission" },
  { href: "/supplier-quotes", label: "Supplier Quotes" },
  { href: "/quote-comparison", label: "Quote Comparison" },
  { href: "/landed-cost", label: "Landed Cost" },
  { href: "/compliance-risks", label: "Compliance Risks" },
  { href: "/shortlist-supplier" as Route, label: "Shortlist Supplier" },
  { href: "/sample-or-order", label: "Sample / Order" },
  { href: "/order-fulfillment", label: "Order Fulfillment" },
  { href: "/buyer-supplier-chat", label: "Buyer-Supplier Chat" },
  { href: "/compliance-checklist", label: "Compliance Checklist" },
  { href: "/admin-supplier-verification", label: "Admin Supplier Verification" },
  { href: "/admin-workflow-chart", label: "Admin Workflow Chart" },
  { href: "/runs", label: "Runs" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/dlq", label: "DLQ" },
];

const buyerQuickLinks: Array<{ href: Route; label: string }> = [
  { href: "/buyer-signup", label: "Buyer Signup" },
  { href: "/rfq-creation", label: "Create RFQ" },
  { href: "/supplier-matching", label: "Match Suppliers" },
  { href: "/quote-comparison", label: "Compare Quotes" },
  { href: "/buyer-workflow", label: "Buyer Workflow" },
];

const supplierQuickLinks: Array<{ href: Route; label: string }> = [
  { href: "/supplier-signup", label: "Supplier Signup" },
  { href: "/supplier-profile", label: "Supplier Profile" },
  { href: "/supplier-rfqs", label: "RFQ Inbox" },
  { href: "/ai-quote-assistant", label: "AI Quote Assistant" },
  { href: "/supplier-workflow", label: "Supplier Workflow" },
];

const adminQuickLinks: Array<{ href: Route; label: string }> = [
  { href: "/admin-dashboard", label: "Admin Dashboard" },
  { href: "/admin-workflow-chart", label: "Workflow Chart" },
  { href: "/admin-supplier-verification", label: "Verification Queue" },
  { href: "/runs", label: "Runs" },
  { href: "/dlq", label: "DLQ" },
];

export function DashboardNav() {
  return (
    <header className="mb-8 rounded-2xl border border-slate-200/70 bg-white/70 p-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-ink px-3 py-2 text-sm font-bold text-white display-font">huhu.com</div>
        <div>
          <p className="text-sm font-semibold text-slate-900">Agentic Sourcing Operating System</p>
          <p className="text-xs text-slate-500">Buyer and supplier workflows, one trust-first interface</p>
        </div>
      </div>

      <nav className="mt-4 flex flex-wrap gap-2">
        {primaryLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-slate-300 bg-white/90 px-3 py-1.5 text-sm font-semibold hover:border-coral"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="mt-3 grid gap-3 md:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-blue-700">Buyer Quick Start</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {buyerQuickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-coral"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-700">Supplier Quick Start</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {supplierQuickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-coral"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-700">Admin Quick Start</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {adminQuickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-coral"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>
      </div>

      <details className="mt-2 rounded-xl border border-slate-200 bg-white px-3 py-2">
        <summary className="cursor-pointer text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
          Open full workflow index
        </summary>
        <nav className="mt-3 flex flex-wrap gap-2">
          {workflowLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-coral"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </details>
    </header>
  );
}
