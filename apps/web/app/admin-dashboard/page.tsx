import Link from "next/link";
import type { Route } from "next";
import { DashboardNav } from "../../components/DashboardNav";

const modules: Array<{ href: Route; label: string }> = [
  { href: "/admin-workflow-chart", label: "Unified workflow chart" },
  { href: "/admin-supplier-verification", label: "Admin supplier verification" },
  { href: "/supplier-verification", label: "Supplier verification overview" },
  { href: "/runs", label: "Workflow runs" },
  { href: "/dlq", label: "Dead-letter queue" },
];

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <p className="pill">Admin Dashboard</p>
        <h1 className="display-font mt-4 text-4xl font-bold">Governance, Quality, and Verification Control</h1>
        <p className="mt-3 max-w-3xl text-slate-700">
          Operations teams can monitor workflow throughput, review verification queues, and enforce trust policies.
        </p>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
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
