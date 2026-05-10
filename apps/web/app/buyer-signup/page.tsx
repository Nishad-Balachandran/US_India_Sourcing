"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { registerTenant } from "../../lib/api";
import { requireHumanApproval, saveBuyerWorkflowState } from "../../lib/buyerWorkflowState";

export default function BuyerSignupPage() {
  const [companyName, setCompanyName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [country, setCountry] = useState("United States");
  const [status, setStatus] = useState("Fill buyer details");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!companyName.trim() || !workEmail.trim()) {
      setStatus("Company name and work email are required.");
      return;
    }

    if (!requireHumanApproval("Buyer Signup", "Create buyer account and issue API key")) {
      setStatus("Human approval required. Signup not executed.");
      return;
    }

    setIsSubmitting(true);
    setStatus("Creating buyer tenant...");
    try {
      const registration = await registerTenant({
        name: companyName.trim(),
        email: workEmail.trim(),
        plan: "pro",
      });

      saveBuyerWorkflowState({
        apiKey: registration.apiKey,
        buyerName: companyName.trim(),
        buyerEmail: workEmail.trim(),
        buyerCountry: country.trim() || "United States",
      });

      setStatus(
        registration.existingTenant
          ? "Buyer already existed. Issued fresh API key and saved workflow context."
          : "Buyer signup complete. API key captured for workflow steps.",
      );
    } catch (error) {
      setStatus(error instanceof Error ? `Signup failed: ${error.message}` : "Signup failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Buyer Signup</h1>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Company name" value={companyName} onChange={(event) => setCompanyName(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Work email" type="email" value={workEmail} onChange={(event) => setWorkEmail(event.target.value)} />
          <input className="h-11 rounded-xl border border-slate-300 px-3" placeholder="Country" value={country} onChange={(event) => setCountry(event.target.value)} />
          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 font-semibold text-white disabled:opacity-50" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create buyer account"}
          </button>
        </form>
        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
