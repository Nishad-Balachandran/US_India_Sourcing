"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { requireHumanApproval } from "../../lib/buyerWorkflowState";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function SupplierProfilePage() {
  const [profile, setProfile] = useState({
    company: "",
    categoryFocus: "Textiles",
    exportMarkets: "US, EU",
    certifications: "ISO 9001",
  });
  const [status, setStatus] = useState("Update supplier profile details");

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requireHumanApproval("Supplier Profile", "Save supplier profile changes")) {
      setStatus("Human approval required. Profile changes not saved.");
      return;
    }
    saveSupplierWorkflowState({ businessDetailsUploaded: true });
    setStatus("Supplier profile saved locally. Connect to profile API next.");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Supplier Profile</h1>
        <form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={handleSave}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Company" value={profile.company} onChange={(event) => setProfile((prev) => ({ ...prev, company: event.target.value }))} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Category focus" value={profile.categoryFocus} onChange={(event) => setProfile((prev) => ({ ...prev, categoryFocus: event.target.value }))} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Export markets" value={profile.exportMarkets} onChange={(event) => setProfile((prev) => ({ ...prev, exportMarkets: event.target.value }))} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Certifications" value={profile.certifications} onChange={(event) => setProfile((prev) => ({ ...prev, certifications: event.target.value }))} />
          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 font-semibold text-white" type="submit">Save profile</button>
        </form>
        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
