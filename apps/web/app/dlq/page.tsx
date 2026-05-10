"use client";

import { useState } from "react";
import { DashboardNav } from "../../components/DashboardNav";
import { listDeadLetterQueue } from "../../lib/api";

export default function DlqPage() {
  const [apiKey, setApiKey] = useState("");
  const [rows, setRows] = useState<Array<{ runId?: string; finalError?: string; attemptsExhausted?: number }>>([]);
  const [status, setStatus] = useState("Ready");

  async function refresh() {
    if (!apiKey) {
      setStatus("Paste API key first");
      return;
    }
    setStatus("Loading DLQ...");
    try {
      const res = await listDeadLetterQueue(apiKey);
      setRows(res.deadLetterRuns as Array<{ runId?: string; finalError?: string; attemptsExhausted?: number }>);
      setStatus(`Loaded ${res.deadLetterRuns.length} DLQ records`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to load DLQ");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <DashboardNav />
      <section className="card p-6">
        <h1 className="text-3xl font-bold">Dead Letter Queue</h1>
        <div className="mt-4 flex flex-col gap-3 md:flex-row">
          <input
            className="h-10 flex-1 rounded-xl border border-slate-300 px-3"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="x-api-key"
          />
          <button className="rounded-xl bg-ink px-4 py-2 text-white" onClick={refresh}>
            Refresh
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-600">{status}</p>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2">Run ID</th>
                <th className="py-2">Attempts</th>
                <th className="py-2">Final Error</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.runId} className="border-b border-slate-100">
                  <td className="py-2">{row.runId ?? "-"}</td>
                  <td className="py-2">{row.attemptsExhausted ?? 0}</td>
                  <td className="py-2">{row.finalError ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
