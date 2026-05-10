import Link from "next/link";
import type { Route } from "next";
import { DashboardNav } from "../../components/DashboardNav";

const modules: Array<{ href: Route; label: string }> = [
  { href: "/buyer-workflow", label: "End-to-end buyer workflow" },
  { href: "/buyer-signup", label: "Buyer signup" },
  { href: "/rfq-creation", label: "RFQ creation" },
  { href: "/ai-rfq-assistant", label: "AI RFQ assistant" },
  { href: "/supplier-matching", label: "Supplier matching" },
  { href: "/quote-comparison", label: "Quote comparison" },
  { href: "/buyer-supplier-chat", label: "Buyer-supplier chat" },
  { href: "/compliance-checklist", label: "Basic compliance checklist" },
];

export default function BuyerDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Buyer Dashboard</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Control Procurement from One Workspace</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          Launch RFQs, compare supplier quotes, chat with vendors, and track readiness with compliance checkpoints.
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
