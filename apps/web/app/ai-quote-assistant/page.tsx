"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import {
  loadBuyerWorkflowState,
  requestHumanApprovalToken,
  requireHumanApproval,
} from "../../lib/buyerWorkflowState";
import { createSupplierQuoteDraft, listSupplierRfqs } from "../../lib/api";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

export default function AiQuoteAssistantPage() {
  const [apiKey, setApiKey] = useState("");
  const [rfqId, setRfqId] = useState("RFQ-5001");
  const [rfqSummary, setRfqSummary] = useState("10,000 cotton tote bags, Dallas delivery in 45 days");
  const [draftQuote, setDraftQuote] = useState("AI draft quote will appear here");
  const [status, setStatus] = useState("Generate quote with AI support");

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
  }, []);

  useEffect(() => {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) return;
    void listSupplierRfqs(normalizedApiKey, 1)
      .then((response) => {
        if (response.rfqs[0]?.id) {
          setRfqId(response.rfqs[0].id);
        }
      })
      .catch(() => {
        // Keep default RFQ ID when supplier RFQs cannot be loaded.
      });
  }, [apiKey]);

  async function generateQuote() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("API key is required. Complete buyer onboarding first or paste key.");
      return;
    }
    if (!rfqId.trim() || !rfqSummary.trim()) {
      setStatus("RFQ ID and summary are required.");
      return;
    }

    let approvalId: string | null = null;
    try {
      approvalId = await requestHumanApprovalToken(
        normalizedApiKey,
        "AI Quote Assistant",
        "Generate supplier quote draft",
      );
    } catch (error) {
      setStatus(error instanceof Error ? `Approval failed: ${error.message}` : "Approval failed");
      return;
    }

    if (!approvalId && !requireHumanApproval("AI Quote Assistant", "Generate supplier quote draft")) {
      setStatus("Human approval required. Quote draft not generated.");
      return;
    }
    if (!approvalId) {
      setStatus("Backend approval token is required for quote generation.");
      return;
    }

    setStatus("Generating quote draft from backend...");
    try {
      const response = await createSupplierQuoteDraft(
        normalizedApiKey,
        { rfqId: rfqId.trim(), summary: rfqSummary.trim() },
        approvalId,
      );

      setDraftQuote(response.quote.draftText);
      saveSupplierWorkflowState({
        quotePrepared: true,
        orderId: response.createdOrder.id,
      });
      setStatus(`Quote ${response.quote.id} generated. Order ${response.createdOrder.id} created.`);
    } catch (error) {
      setStatus(error instanceof Error ? `Quote generation failed: ${error.message}` : "Quote generation failed");
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">AI Quote Assistant</h1>
        <input
          className="mt-6 h-11 w-full rounded-xl border border-slate-300 px-3"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="x-api-key"
        />
        <input
          className="mt-3 h-11 w-full rounded-xl border border-slate-300 px-3"
          value={rfqId}
          onChange={(e) => setRfqId(e.target.value)}
          placeholder="RFQ ID (e.g. RFQ-5001)"
        />
        <textarea className="mt-6 min-h-[120px] w-full rounded-xl border border-slate-300 px-3 py-2" value={rfqSummary} onChange={(e) => setRfqSummary(e.target.value)} />
        <button className="mt-3 rounded-xl bg-coral px-5 py-2.5 font-semibold text-white" onClick={generateQuote}>Generate Quote Draft</button>
        <p className="mt-3 text-sm text-slate-600">{status}</p>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{draftQuote}</pre>
      </section>
    </main>
  );
}
