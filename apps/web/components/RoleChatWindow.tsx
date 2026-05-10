"use client";

import { useEffect, useMemo, useState } from "react";
import { submitRoleChat, type RoleChatResponse } from "../lib/api";
import { requestHumanApprovalToken } from "../lib/buyerWorkflowState";

type ChatRole = "buyer" | "supplier";

type ChatMessage = {
  id: string;
  sender: "user" | "assistant";
  text: string;
};

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "init",
  sender: "assistant",
  text: "Hi, I am huhu AI orchestrator. Pick Buyer or Supplier, enter one-line requirement, and I will trigger the matching workflow.",
};

export function RoleChatWindow() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [role, setRole] = useState<ChatRole>("buyer");
  const [actorName, setActorName] = useState("Buyer Workspace");
  const [apiKey, setApiKey] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roleLabel = useMemo(() => (role === "buyer" ? "Buyer Flow" : "Supplier Flow"), [role]);

  useEffect(() => {
    const savedRole = (localStorage.getItem("huhu_chat_role") as ChatRole | null) ?? "buyer";
    const savedApiKey = localStorage.getItem("huhu_api_key") ?? "";
    const savedActorName =
      localStorage.getItem(`huhu_chat_actor_${savedRole}`) ??
      (savedRole === "buyer" ? "Buyer Workspace" : "Supplier Workspace");

    const savedMessagesRaw = localStorage.getItem(`huhu_chat_messages_${savedRole}`);
    const savedMessages = savedMessagesRaw ? (JSON.parse(savedMessagesRaw) as ChatMessage[]) : null;

    setRole(savedRole);
    setApiKey(savedApiKey);
    setActorName(savedActorName);
    setMessages(savedMessages && savedMessages.length > 0 ? savedMessages : [INITIAL_ASSISTANT_MESSAGE]);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem("huhu_chat_role", role);
    localStorage.setItem("huhu_api_key", apiKey);
    localStorage.setItem(`huhu_chat_actor_${role}`, actorName);
  }, [role, apiKey, actorName, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(`huhu_chat_messages_${role}`, JSON.stringify(messages));
  }, [messages, role, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    const savedActorName =
      localStorage.getItem(`huhu_chat_actor_${role}`) ??
      (role === "buyer" ? "Buyer Workspace" : "Supplier Workspace");
    const savedMessagesRaw = localStorage.getItem(`huhu_chat_messages_${role}`);
    const savedMessages = savedMessagesRaw ? (JSON.parse(savedMessagesRaw) as ChatMessage[]) : null;

    setActorName(savedActorName);
    setMessages(savedMessages && savedMessages.length > 0 ? savedMessages : [INITIAL_ASSISTANT_MESSAGE]);
  }, [role, isHydrated]);

  async function handleSubmit() {
    const trimmed = input.trim();
    if (!apiKey || trimmed.length < 3 || isSubmitting) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSubmitting(true);

    try {
      const approvalWorkflow = role === "buyer" ? "AI RFQ Assistant" : "Role Chat";
      const approvalAction =
        role === "buyer"
          ? "Generate AI RFQ draft from buyer intent"
          : "Trigger supplier growth workflow";
      const approvalId = await requestHumanApprovalToken(apiKey, approvalWorkflow, approvalAction);
      if (!approvalId) {
        throw new Error("Human approval was not granted");
      }

      const response = await submitRoleChat(apiKey, {
        role,
        message: trimmed,
        actorName,
      }, approvalId);
      setMessages((prev) => [...prev, assistantFromResponse(response)]);
    } catch (error) {
      const text = error instanceof Error ? error.message : "Workflow trigger failed";
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "assistant",
          text: `I could not trigger the workflow: ${text}`,
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  }

  function clearRoleChat() {
    setMessages([INITIAL_ASSISTANT_MESSAGE]);
    localStorage.removeItem(`huhu_chat_messages_${role}`);
  }

  return (
    <section className="card mt-10 p-6 animate-rise" style={{ animationDelay: "260ms" }}>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coral">AI Chat Orchestrator</p>
        <span className="pill">{roleLabel}</span>
      </div>

      <h2 className="mt-2 display-font text-2xl font-bold">One-line requirement -&gt; automatic workflow trigger</h2>
      <p className="mt-1 text-sm text-slate-600">
        Buyers trigger end-to-end sourcing workflows. Suppliers trigger growth and trust optimization workflows.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="flex rounded-xl border border-slate-300 bg-white p-1">
          <button
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${role === "buyer" ? "bg-ink text-white" : "text-slate-600"}`}
            onClick={() => {
              setRole("buyer");
            }}
          >
            Buyer
          </button>
          <button
            className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold ${role === "supplier" ? "bg-ink text-white" : "text-slate-600"}`}
            onClick={() => {
              setRole("supplier");
            }}
          >
            Supplier
          </button>
        </div>

        <input
          className="h-11 rounded-xl border border-slate-300 bg-white px-3"
          value={actorName}
          onChange={(e) => setActorName(e.target.value)}
          placeholder="Actor name"
        />

        <input
          className="h-11 rounded-xl border border-slate-300 bg-white px-3"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="x-api-key"
        />
      </div>

      <div className="mt-3 flex justify-end">
        <button className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold" onClick={clearRoleChat}>
          Clear {roleLabel} Chat
        </button>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white/75 p-4">
        <div className="max-h-72 space-y-3 overflow-auto pr-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                msg.sender === "user"
                  ? "ml-auto bg-ink text-white"
                  : "bg-mist text-slate-800"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <input
            className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              role === "buyer"
                ? "e.g. Need 20,000 eco cotton totes delivered to Dallas in 45 days"
                : "e.g. Help me improve quote quality and win more US orders"
            }
          />
          <button
            className="rounded-xl bg-coral px-4 py-2 font-semibold text-white"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Triggering..." : "Trigger"}
          </button>
        </div>
      </div>
    </section>
  );
}

function assistantFromResponse(response: RoleChatResponse): ChatMessage {
  const details = [
    `Workflow: ${response.workflowType}`,
    `Run ID: ${response.runId}`,
    `Status: ${response.status}${response.executorMode ? ` (${response.executorMode})` : ""}`,
  ];

  if (response.nextActions && response.nextActions.length > 0) {
    details.push(`Next actions: ${response.nextActions.join(" | ")}`);
  }

  if (typeof response.matchedSupplierCount === "number") {
    details.push(`Matched suppliers: ${response.matchedSupplierCount}`);
  }

  return {
    id: `a-${Date.now()}`,
    sender: "assistant",
    text: `${response.assistantMessage}\n${details.join("\n")}`,
  };
}
