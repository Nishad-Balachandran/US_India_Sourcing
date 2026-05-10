"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { submitRoleChat } from "../../lib/api";
import {
  loadBuyerWorkflowState,
  requestHumanApprovalToken,
  requireHumanApproval,
  saveBuyerWorkflowState,
} from "../../lib/buyerWorkflowState";

export default function AiRfqAssistantPage() {
  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("Need 12,000 cotton tote bags to Dallas in 45 days");
  const [output, setOutput] = useState("AI RFQ output will appear here.");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const stored = loadBuyerWorkflowState();
    setApiKey(stored.apiKey);
    if (stored.requestText) {
      setPrompt(stored.requestText);
    }
  }, []);

  async function generateDraft() {
    const text = prompt.trim();
    if (!text) {
      setOutput("Enter a requirement to generate RFQ draft.");
      return;
    }

    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setOutput("API key missing. Complete Buyer Signup first or paste x-api-key.");
      return;
    }

    let approvalId: string | null = null;
    try {
      approvalId = await requestHumanApprovalToken(
        normalizedApiKey,
        "AI RFQ Assistant",
        "Generate AI RFQ draft from buyer intent",
      );
    } catch (error) {
      setOutput(error instanceof Error ? `Approval failed: ${error.message}` : "Approval failed");
      return;
    }
    if (!approvalId && !requireHumanApproval("AI RFQ Assistant", "Generate AI RFQ draft from buyer intent")) {
      setOutput("Human approval required. RFQ generation skipped.");
      return;
    }

    setIsLoading(true);
    setOutput("Generating AI RFQ draft...");

    try {
      const response = await submitRoleChat(normalizedApiKey, {
        role: "buyer",
        message: text,
        actorName: "Buyer Workflow",
      }, approvalId ?? undefined);

      saveBuyerWorkflowState({
        apiKey: normalizedApiKey,
        requestText: text,
        runId: response.runId,
      });

      setOutput(
        [
          "RFQ Draft via AI Agent",
          `- Run ID: ${response.runId}`,
          `- Workflow Type: ${response.workflowType}`,
          `- Status: ${response.status}`,
          `- Assistant: ${response.assistantMessage}`,
          ...(response.nextActions ?? []).map((action) => `- Next: ${action}`),
        ].join("\n"),
      );
    } catch (error) {
      setOutput(error instanceof Error ? `AI RFQ failed: ${error.message}` : "AI RFQ failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">AI RFQ Assistant</h1>
        <input className="mt-6 h-11 w-full rounded-xl border border-slate-300 px-3" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="x-api-key" />
        <textarea className="mt-6 min-h-[120px] w-full rounded-xl border border-slate-300 px-3 py-2" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
        <button className="mt-3 rounded-xl bg-coral px-5 py-2.5 font-semibold text-white disabled:opacity-50" onClick={generateDraft} disabled={isLoading}>
          {isLoading ? "Generating..." : "Generate RFQ Draft"}
        </button>
        <pre className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{output}</pre>
      </section>
    </main>
  );
}
