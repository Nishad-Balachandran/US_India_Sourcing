"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { loadSupplierWorkflowState, saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type Product = {
  name: string;
  moq: string;
  leadTime: string;
};

export default function ProductCatalogPage() {
  const [products, setProducts] = useState<Product[]>([
    { name: "Organic Cotton Tote", moq: "5000", leadTime: "35 days" },
    { name: "Canvas Promo Bag", moq: "3000", leadTime: "28 days" },
  ]);
  const [draft, setDraft] = useState<Product>({ name: "", moq: "", leadTime: "" });
  const [status, setStatus] = useState("Human approval is required before catalog updates.");

  function addProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim()) return;
    if (!requireHumanApproval("Product Catalog", "Add product catalog row")) {
      setStatus("Human approval required. Product was not added.");
      return;
    }
    setProducts((prev) => [...prev, draft]);
    setDraft({ name: "", moq: "", leadTime: "" });
    const current = loadSupplierWorkflowState();
    saveSupplierWorkflowState({ catalogItems: current.catalogItems + 1 });
    setStatus(`Product ${draft.name} added with human approval.`);
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Product Catalog</h1>

        <form className="mt-6 grid gap-3 md:grid-cols-[2fr,1fr,1fr,auto]" onSubmit={addProduct}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Product name" value={draft.name} onChange={(event) => setDraft((prev) => ({ ...prev, name: event.target.value }))} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="MOQ" value={draft.moq} onChange={(event) => setDraft((prev) => ({ ...prev, moq: event.target.value }))} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Lead time" value={draft.leadTime} onChange={(event) => setDraft((prev) => ({ ...prev, leadTime: event.target.value }))} />
          <button className="rounded-xl bg-coral px-4 py-2 text-white font-semibold" type="submit">Add</button>
        </form>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Product</th>
                <th className="py-2">MOQ</th>
                <th className="py-2">Lead Time</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={`${product.name}-${product.moq}`} className="border-b border-slate-100">
                  <td className="py-2">{product.name}</td>
                  <td className="py-2">{product.moq}</td>
                  <td className="py-2">{product.leadTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
