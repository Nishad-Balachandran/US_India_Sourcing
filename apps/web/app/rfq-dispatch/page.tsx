"use client";

import { useMemo, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

type Supplier = {
  id: string;
  name: string;
  city: string;
};

const supplierPool: Supplier[] = [
  { id: "sup-001", name: "Surat Cotton Works", city: "Surat" },
  { id: "sup-002", name: "Noida Stitch Labs", city: "Noida" },
  { id: "sup-003", name: "Tirupur Fabric House", city: "Tirupur" },
  { id: "sup-004", name: "Jaipur Eco Bags", city: "Jaipur" },
];

export default function RfqDispatchPage() {
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState("Select suppliers to send RFQ");

  const selectedCount = useMemo(() => selected.length, [selected.length]);

  function toggleSupplier(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]));
  }

  function dispatchRfq() {
    if (selected.length === 0) {
      setStatus("Select at least one supplier.");
      return;
    }
    if (!requireHumanApproval("RFQ Dispatch", "Send RFQ to selected suppliers")) {
      setStatus("Human approval required. RFQ dispatch cancelled.");
      return;
    }
    const selectedSuppliers = supplierPool.filter((supplier) => selected.includes(supplier.id)).map((supplier) => supplier.name);
    saveBuyerWorkflowState({ selectedSuppliers });
    setStatus(`RFQ dispatched to ${selected.length} supplier(s).`);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">RFQ Dispatch</h1>
        <p className="mt-3 text-slate-700">Choose matched suppliers and send RFQ in one step. Selected: <span className="font-semibold">{selectedCount}</span></p>

        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {supplierPool.map((supplier) => (
            <label key={supplier.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
              <input type="checkbox" checked={selected.includes(supplier.id)} onChange={() => toggleSupplier(supplier.id)} />
              <span><span className="font-semibold">{supplier.name}</span> · {supplier.city}</span>
            </label>
          ))}
        </div>

        <button className="mt-5 rounded-xl bg-coral px-5 py-2.5 text-white font-semibold" onClick={dispatchRfq}>Send RFQ to Selected Suppliers</button>
        <p className="mt-3 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
