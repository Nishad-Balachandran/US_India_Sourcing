"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { runWorkflowAsync } from "../../lib/api";
import {
  loadBuyerWorkflowState,
  requestHumanApprovalToken,
  requireHumanApproval,
  saveBuyerWorkflowState,
} from "../../lib/buyerWorkflowState";

export default function RfqCreationPage() {
  const [apiKey, setApiKey] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [requirement, setRequirement] = useState("");
  const [targetDeliveryDays, setTargetDeliveryDays] = useState("45");
  const [status, setStatus] = useState("Draft RFQ details");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    if (stored.buyerName) setBuyerName(stored.buyerName);
    if (stored.requestText) setRequirement(stored.requestText);
    if (stored.targetDeliveryDays) setTargetDeliveryDays(String(stored.targetDeliveryDays));
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!buyerName.trim() || !requirement.trim()) {
      setStatus("Buyer name and requirement are required.");
      return;
    }

    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("API key is required. Complete Buyer Signup first or paste key here.");
      return;
    }

    let approvalId: string | null = null;
    try {
      approvalId = await requestHumanApprovalToken(
        normalizedApiKey,
        "RFQ Creation",
        "Submit sourcing request to async workflow",
      );
    } catch (error) {
      setStatus(error instanceof Error ? `Approval failed: ${error.message}` : "Approval failed");
      return;
    }
    if (!approvalId && !requireHumanApproval("RFQ Creation", "Submit sourcing request to async workflow")) {
      setStatus("Human approval required. RFQ was not submitted.");
      return;
    }

    setIsSubmitting(true);
    setStatus("Submitting RFQ to workflow engine...");
    try {
      const run = await runWorkflowAsync(normalizedApiKey, {
        buyerName: buyerName.trim(),
        requestText: requirement.trim(),
        targetDeliveryDays: Number(targetDeliveryDays) || 45,
      }, approvalId ?? undefined);

      saveBuyerWorkflowState({
        apiKey: normalizedApiKey,
        buyerName: buyerName.trim(),
        requestText: requirement.trim(),
        targetDeliveryDays: Number(targetDeliveryDays) || 45,
        runId: run.runId,
      });

      setStatus(`RFQ queued. Run ID: ${run.runId}`);
    } catch (error) {
      setStatus(error instanceof Error ? `RFQ submit failed: ${error.message}` : "RFQ submit failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">RFQ Creation</h1>
        <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={buyerName} onChange={(event) => setBuyerName(event.target.value)} placeholder="Buyer name" />
          <textarea className="min-h-[120px] rounded-xl border border-slate-300 px-3 py-2" value={requirement} onChange={(event) => setRequirement(event.target.value)} placeholder="Requirement details" />
          <input className="h-11 rounded-xl border border-slate-300 px-3" value={targetDeliveryDays} onChange={(event) => setTargetDeliveryDays(event.target.value)} placeholder="Target delivery days" />
          <button className="w-fit rounded-xl bg-ink px-5 py-2.5 font-semibold text-white disabled:opacity-50" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Create RFQ"}
          </button>
        </form>
        <p className="mt-4 rounded-xl bg-mist px-3 py-2 text-sm font-semibold text-slate-700">{status}</p>
      </section>
    </main>
  );
}
