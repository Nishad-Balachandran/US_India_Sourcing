"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";

type VerificationRow = {
  id: string;
  supplier: string;
  city: string;
  status: "pending" | "approved" | "rejected";
};

export default function AdminSupplierVerificationPage() {
  const [rows, setRows] = useState<VerificationRow[]>([
    { id: "SV-1001", supplier: "Surat Cotton Works", city: "Surat", status: "pending" },
    { id: "SV-1002", supplier: "Noida Stitch Labs", city: "Noida", status: "pending" },
    { id: "SV-1003", supplier: "Tirupur Fabric House", city: "Tirupur", status: "approved" },
  ]);
  const [statusMessage, setStatusMessage] = useState("Human approval required for every verification decision.");

  function updateStatus(id: string, status: "approved" | "rejected") {
    if (!requireHumanApproval("Admin Supplier Verification", `Set supplier verification status to ${status}`)) {
      setStatusMessage("Human approval required. Verification status unchanged.");
      return;
    }
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, status } : row)));
    setStatusMessage(`Verification ${id} updated to ${status}.`);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Admin Supplier Verification</h1>
        <p className="mt-3 text-slate-700">Review supplier readiness and approve trusted vendors for buyer matching.</p>
        <p className="mt-2 text-sm text-slate-600">{statusMessage}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Verification ID</th>
                <th className="py-2">Supplier</th>
                <th className="py-2">City</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-slate-100">
                  <td className="py-2">{row.id}</td>
                  <td className="py-2">{row.supplier}</td>
                  <td className="py-2">{row.city}</td>
                  <td className="py-2 capitalize">{row.status}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button
                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                        onClick={() => updateStatus(row.id, "approved")}
                      >
                        Approve
                      </button>
                      <button
                        className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800"
                        onClick={() => updateStatus(row.id, "rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
