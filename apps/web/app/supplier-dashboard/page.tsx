import Link from "next/link";
import type { Route } from "next";
import { DashboardNav } from "../../components/DashboardNav";

const modules: Array<{ href: Route; label: string }> = [
  { href: "/supplier-workflow", label: "End-to-end supplier workflow" },
  { href: "/supplier-signup", label: "Supplier signup" },
  { href: "/supplier-profile", label: "Supplier profile" },
  { href: "/product-catalog", label: "Product catalog" },
  { href: "/ai-listing-recommendations", label: "AI listing recommendations" },
  { href: "/supplier-rfqs", label: "Supplier RFQs" },
  { href: "/ai-quote-assistant", label: "AI quote assistant" },
  { href: "/quote-submission", label: "Quote submission" },
  { href: "/buyer-supplier-chat", label: "Buyer-supplier chat" },
  { href: "/supplier-orders", label: "Supplier orders" },
  { href: "/supplier-documents", label: "Supplier documents" },
  { href: "/supplier-production-status", label: "Production/shipping status" },
  { href: "/compliance-checklist", label: "Basic compliance checklist" },
];

export default function SupplierDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Supplier Dashboard</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Grow Win Rate and Trust Score</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          Keep your profile complete, publish product catalog entries, and submit competitive quotes faster.
        </p>

        <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Link
              key={module.href}
              href={module.href}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:border-coral"
            >
              {module.label}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
