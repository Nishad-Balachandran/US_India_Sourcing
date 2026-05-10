"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { searchSuppliers } from "../../lib/api";

export default function SuppliersPage() {
  const [apiKey, setApiKey] = useState("");
  const [query, setQuery] = useState("organic cotton tote");
  const [rows, setRows] = useState<Array<{ supplier?: { supplierId?: string; name?: string; city?: string } }>>([]);
  const [status, setStatus] = useState("Ready");

  async function runSearch() {
    if (!apiKey) {
      setStatus("Paste API key first");
      return;
    }
    setStatus("Searching...");
    try {
      const res = await searchSuppliers(apiKey, query, 15);
      setRows(res.suppliers as Array<{ supplier?: { supplierId?: string; name?: string; city?: string } }>);
      setStatus(`Found ${res.suppliers.length} suppliers`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Search failed");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6">
        <h1 className="text-3xl font-bold">Supplier Search</h1>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr,1fr,auto]">
          <input
            className="h-10 rounded-xl border border-slate-300 px-3"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="x-api-key"
          />
          <input
            className="h-10 rounded-xl border border-slate-300 px-3"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search query"
          />
          <button className="rounded-xl bg-coral px-4 py-2 text-white" onClick={runSearch}>
            Search
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Supplier ID</th>
                <th className="py-2">Name</th>
                <th className="py-2">City</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.supplier?.supplierId} className="border-b border-slate-100">
                  <td className="py-2">{row.supplier?.supplierId ?? "-"}</td>
                  <td className="py-2">{row.supplier?.name ?? "-"}</td>
                  <td className="py-2">{row.supplier?.city ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
