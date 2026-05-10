"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function SupplierSignupPage() {
  const [supplierName, setSupplierName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [status, setStatus] = useState("Fill supplier details");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supplierName.trim() || !email.trim()) {
      setStatus("Supplier name and email are required.");
      return;
    }
    if (!requireHumanApproval("Supplier Signup", "Create supplier account")) {
      setStatus("Human approval required. Supplier signup cancelled.");
      return;
    }
    saveSupplierWorkflowState({
      supplierName: supplierName.trim(),
      supplierEmail: email.trim(),
      supplierCity: city.trim(),
    });
    setStatus("Supplier signup captured. Connect this form to supplier onboarding API.");
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Signup</h1>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Supplier name" value={supplierName} onChange={(event) => setSupplierName(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="City" value={city} onChange={(event) => setCity(event.target.value)} />
          <button className="w-fit rounded-xl bg-coral px-5 py-2.5 font-semibold text-white" type="submit">Create supplier account</button>
        </form>
        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
