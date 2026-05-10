"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { saveSupplierWorkflowState } from "../../lib/supplierWorkflowState";

type Message = { role: "buyer" | "supplier"; text: string };

export default function BuyerSupplierChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "buyer", text: "Can you confirm final delivery by week 6?" },
    { role: "supplier", text: "Yes, if artwork approval is done in 48 hours." },
  ]);
  const [role, setRole] = useState<"buyer" | "supplier">("buyer");
  const [draft, setDraft] = useState("");

  function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [...prev, { role, text: draft.trim() }]);
    saveSupplierWorkflowState({ negotiationActive: true });
    setDraft("");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6 md:p-8">
        <h1 className="display-font text-4xl font-bold">Buyer-Supplier Chat</h1>

        <div className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-white p-4">
          {messages.map((message, index) => (
            <p key={`${message.role}-${index}`} className="text-sm text-slate-700">
              <span className="font-semibold capitalize">{message.role}:</span> {message.text}
            </p>
          ))}
        </div>

        <form className="mt-4 flex flex-col gap-2 md:flex-row" onSubmit={sendMessage}>
          <select className="h-11 rounded-xl border border-slate-300 px-3 md:w-40" value={role} onChange={(event) => setRole(event.target.value as "buyer" | "supplier")}>
            <option value="buyer">Buyer</option>
            <option value="supplier">Supplier</option>
          </select>
          <input className="h-11 flex-1 rounded-xl border border-slate-300 px-3" placeholder="Type message" value={draft} onChange={(event) => setDraft(event.target.value)} />
          <button className="rounded-xl bg-ink px-5 py-2.5 text-white font-semibold" type="submit">Send</button>
        </form>
      </section>
    </main>
  );
}
