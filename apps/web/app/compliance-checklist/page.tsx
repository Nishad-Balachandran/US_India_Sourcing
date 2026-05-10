"use client";

import { useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";

const items = [
  "Commercial invoice template ready",
  "Packing list format validated",
  "HS code confirmed",
  "Quality inspection plan accepted",
  "Labeling and carton marks approved",
  "Export declaration docs prepared",
];

export default function ComplianceChecklistPage() {
  const [checked, setChecked] = useState<string[]>([]);
  const [status, setStatus] = useState("Human review required before checklist updates.");

  const progress = useMemo(() => `${checked.length}/${items.length}`, [checked.length]);

  function toggleItem(item: string) {
    if (!requireHumanApproval("Compliance Checklist", `Toggle checklist item: ${item}`)) {
      setStatus("Human approval required. Checklist unchanged.");
      return;
    }
    setChecked((prev) => (prev.includes(item) ? prev.filter((entry) => entry !== item) : [...prev, item]));
    setStatus(`Checklist updated: ${item}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Basic Compliance Checklist</h1>
        <p className="mt-3 text-slate-700">Progress: <span className="font-semibold">{progress}</span></p>
        <p className="mt-2 text-sm text-slate-600">{status}</p>

        <ul className="mt-5 space-y-2">
          {items.map((item) => (
            <li key={item} className="rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-700">
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={checked.includes(item)} onChange={() => toggleItem(item)} />
                <span>{item}</span>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
