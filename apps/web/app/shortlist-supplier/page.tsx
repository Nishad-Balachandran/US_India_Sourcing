"use client";

import { useEffect, useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { loadBuyerWorkflowState, requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

type Row = {
  id: string;
  supplier: string;
  score: number;
  shortlisted: boolean;
};

const initialRows: Row[] = [
  { id: "s1", supplier: "Surat Cotton Works", score: 93, shortlisted: false },
  { id: "s2", supplier: "Noida Stitch Labs", score: 89, shortlisted: false },
  { id: "s3", supplier: "Tirupur Fabric House", score: 87, shortlisted: false },
];

export default function ShortlistSupplierPage() {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [status, setStatus] = useState("Choose supplier shortlist");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    const sourceSuppliers = stored.selectedSuppliers.length > 0 ? stored.selectedSuppliers : initialRows.map((row) => row.supplier);
    const restored = sourceSuppliers.map((supplier, index) => ({
      id: `stored-${index + 1}`,
      supplier,
      score: Math.max(70, 95 - index * 3),
      shortlisted: stored.shortlistedSuppliers.includes(supplier),
    }));
    setRows(restored);
  }, []);

  const count = useMemo(() => rows.filter((row) => row.shortlisted).length, [rows]);

  function toggleShortlist(id: string) {
    if (!requireHumanApproval("Supplier Shortlist", "Update shortlisted suppliers")) {
      setStatus("Human approval required. Shortlist unchanged.");
      return;
    }

    setRows((prev) => {
      const next = prev.map((row) => (row.id === id ? { ...row, shortlisted: !row.shortlisted } : row));
      const shortlistedSuppliers = next.filter((row) => row.shortlisted).map((row) => row.supplier);
      saveBuyerWorkflowState({ shortlistedSuppliers });
      setStatus(`Saved shortlist with ${shortlistedSuppliers.length} supplier(s).`);
      return next;
    });
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Buyer Shortlist Supplier</h1>
        <p className="mt-3 text-slate-700">Shortlisted suppliers: <span className="font-semibold">{count}</span></p>
        <p className="mt-2 text-sm text-slate-600">{status}</p>

        <div className="mt-6 space-y-3">
          {rows.map((row) => (
            <article key={row.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-bold text-slate-900">{row.supplier}</h2>
                <p className="text-sm text-slate-700">AI match score: {row.score}</p>
              </div>
              <button
                className={`rounded-xl px-4 py-2 text-sm font-semibold ${row.shortlisted ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"}`}
                onClick={() => toggleShortlist(row.id)}
              >
                {row.shortlisted ? "Shortlisted" : "Add to Shortlist"}
              </button>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
