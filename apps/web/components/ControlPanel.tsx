"use client";

import { useEffect, useMemo, useState } from "react";
import {
  getRun,
  getTenantMe,
  listDeadLetterQueue,
  listRuns,
  registerTenant,
  runWorkflowAsync,
  searchSuppliers,
} from "../lib/api";
import { requestHumanApprovalToken, requireHumanApproval } from "../lib/buyerWorkflowState";

type Plan = "starter" | "pro" | "enterprise";

export function ControlPanel() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [tenantName, setTenantName] = useState("Dallas Retail Group");
  const [tenantEmail, setTenantEmail] = useState("ops@dallas.example.com");
  const [plan, setPlan] = useState<Plan>("pro");
  const [apiKey, setApiKey] = useState("");

  const [buyerName, setBuyerName] = useState("Buyer Inc");
  const [requestText, setRequestText] = useState("10,000 organic cotton tote bags");
  const [searchQuery, setSearchQuery] = useState("organic cotton tote");

  const [tenantSummary, setTenantSummary] = useState<string>("No tenant authenticated");
  const [lastRun, setLastRun] = useState<string>("No run submitted");
  const [lastRunId, setLastRunId] = useState<string>("");
  const [runsCount, setRunsCount] = useState<number>(0);
  const [dlqCount, setDlqCount] = useState<number>(0);
  const [supplierCount, setSupplierCount] = useState<number>(0);
  const [status, setStatus] = useState<string>("Ready");
  const [isLoading, setIsLoading] = useState(false);
  const [statusType, setStatusType] = useState<"info" | "success" | "error">("info");

  const maskedKey = useMemo(() => {
    const normalized = apiKey.trim();
    if (!normalized) return "not-set";
    return `${normalized.slice(0, 18)}...${normalized.slice(-6)}`;
  }, [apiKey]);

  useEffect(() => {
    const savedApiKey = localStorage.getItem("huhu_api_key") ?? "";
    const savedTenantSummary = localStorage.getItem("huhu_tenant_summary") ?? "No tenant authenticated";
    const savedLastRun = localStorage.getItem("huhu_last_run") ?? "No run submitted";
    const savedLastRunId = localStorage.getItem("huhu_last_run_id") ?? "";

    setApiKey(savedApiKey);
    setTenantSummary(savedTenantSummary);
    setLastRun(savedLastRun);
    setLastRunId(savedLastRunId);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem("huhu_api_key", apiKey);
  }, [apiKey, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem("huhu_tenant_summary", tenantSummary);
  }, [tenantSummary, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem("huhu_last_run", lastRun);
    localStorage.setItem("huhu_last_run_id", lastRunId);
  }, [lastRun, lastRunId, isHydrated]);

  useEffect(() => {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey || !lastRunId) return;

    const timer = setInterval(async () => {
      try {
        const run = await getRun(normalizedApiKey, lastRunId);
        setLastRun(`${run.id} (${run.status})`);
        if (run.status === "completed" || run.status === "failed") {
          clearInterval(timer);
        }
      } catch {
        clearInterval(timer);
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [apiKey, lastRunId]);

  async function handleRegisterTenant() {
    setIsLoading(true);
    setStatus("Registering tenant...");
    setStatusType("info");
    try {
      const res = await registerTenant({ name: tenantName, email: tenantEmail, plan });
      setApiKey(res.apiKey);
      if (res.existingTenant) {
        setStatus("Tenant already existed. Issued a fresh API key for this email.");
      } else {
        setStatus("Tenant registered and API key captured.");
      }
      setStatusType("success");
    } catch (error) {
      setStatus(`Tenant registration failed: ${toMessage(error)}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLoadTenant() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("Set API key first.");
      setStatusType("error");
      return;
    }
    setIsLoading(true);
    setStatus("Loading tenant profile...");
    setStatusType("info");
    try {
      const me = await getTenantMe(normalizedApiKey);
      setTenantSummary(`${me.name} (${me.plan}) • ${me.email}`);
      setStatus("Tenant profile loaded.");
      setStatusType("success");
    } catch (error) {
      setStatus(`Tenant load failed: ${toMessage(error)}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSupplierSearch() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("Set API key first.");
      setStatusType("error");
      return;
    }
    setIsLoading(true);
    setStatus("Searching suppliers...");
    setStatusType("info");
    try {
      const data = await searchSuppliers(normalizedApiKey, searchQuery, 10);
      setSupplierCount(data.suppliers.length);
      setStatus(`Supplier search completed. Found ${data.suppliers.length} matches.`);
      setStatusType("success");
    } catch (error) {
      setStatus(`Supplier search failed: ${toMessage(error)}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRunAsync() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("Set API key first.");
      setStatusType("error");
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
      setStatus(`Approval failed: ${toMessage(error)}`);
      setStatusType("error");
      return;
    }
    if (!approvalId && !requireHumanApproval("RFQ Creation", "Submit sourcing request to async workflow")) {
      setStatus("Human approval required. Workflow submission cancelled.");
      setStatusType("error");
      return;
    }

    setIsLoading(true);
    setStatus("Submitting async workflow...");
    setStatusType("info");
    try {
      const run = await runWorkflowAsync(normalizedApiKey, {
        buyerName,
        requestText,
        targetDeliveryDays: 45,
      }, approvalId ?? undefined);
      setLastRun(`${run.runId} (${run.status}/${run.executorMode})`);
      setLastRunId(run.runId);
      setStatus(`✓ Workflow queued successfully. Run ID: ${run.runId}`);
      setStatusType("success");
    } catch (error) {
      setStatus(`Workflow submit failed: ${toMessage(error)}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRefreshRuns() {
    const normalizedApiKey = apiKey.trim();
    if (!normalizedApiKey) {
      setStatus("Set API key first.");
      setStatusType("error");
      return;
    }
    setIsLoading(true);
    setStatus("Refreshing run metrics...");
    setStatusType("info");
    try {
      const [runs, dlq] = await Promise.all([
        listRuns(normalizedApiKey),
        listDeadLetterQueue(normalizedApiKey),
      ]);
      setRunsCount(runs.runs.length);
      setDlqCount(dlq.deadLetterRuns.length);
      setStatus(`Run metrics refreshed. ${runs.runs.length} runs, ${dlq.deadLetterRuns.length} in DLQ.`);
      setStatusType("success");
    } catch (error) {
      setStatus(`Metrics refresh failed: ${toMessage(error)}`);
      setStatusType("error");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card p-6 animate-rise" style={{ animationDelay: "120ms" }}>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-coral">Foundation</p>
        <h2 className="mt-1 display-font text-2xl font-bold">Tenant and Access Setup</h2>
        <p className="mt-1 text-sm text-slate-600">Register once, keep one secure key, and run all agentic workflows from one workspace.</p>

        <div className="mt-4 grid gap-3">
          <input
            className="h-10 rounded-xl border border-slate-300 bg-white px-3"
            value={tenantName}
            onChange={(e) => setTenantName(e.target.value)}
            placeholder="Tenant name"
          />
          <input
            className="h-10 rounded-xl border border-slate-300 bg-white px-3"
            value={tenantEmail}
            onChange={(e) => setTenantEmail(e.target.value)}
            placeholder="Tenant email"
          />
          <select
            className="h-10 rounded-xl border border-slate-300 bg-white px-3"
            value={plan}
            onChange={(e) => setPlan(e.target.value as Plan)}
          >
            <option value="starter">starter</option>
            <option value="pro">pro</option>
            <option value="enterprise">enterprise</option>
          </select>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-xl bg-ink px-4 py-2 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleRegisterTenant}
              disabled={isLoading}
            >
              Register Tenant
            </button>
            <button
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleLoadTenant}
              disabled={isLoading}
            >
              Load Tenant
            </button>
          </div>
          <textarea
            className="h-20 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste x-api-key here"
          />
        </div>
      </div>

      <div className="card p-6 animate-rise" style={{ animationDelay: "180ms" }}>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-coral">Buyer Workspace</p>
        <h2 className="mt-1 display-font text-2xl font-bold">Launch Sourcing Workflow</h2>
        <p className="mt-1 text-sm text-slate-600">Describe your demand, discover suppliers, and queue trust-first execution in one action.</p>

        <div className="mt-4 grid gap-3">
          <input
            className="h-10 rounded-xl border border-slate-300 bg-white px-3"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Buyer name"
          />
          <textarea
            className="h-20 rounded-xl border border-slate-300 bg-white px-3 py-2"
            value={requestText}
            onChange={(e) => setRequestText(e.target.value)}
            placeholder="Request text"
          />
          <div className="flex gap-2">
            <input
              className="h-10 flex-1 rounded-xl border border-slate-300 bg-white px-3"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Supplier query"
              disabled={isLoading}
            />
            <button
              className="rounded-xl border border-slate-300 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleSupplierSearch}
              disabled={isLoading}
            >
              {isLoading ? "..." : "Search"}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className="rounded-xl bg-coral px-4 py-2 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleRunAsync}
              disabled={isLoading}
            >
              {isLoading ? "Submitting..." : "Run Async Workflow"}
            </button>
            <button
              className="rounded-xl border border-slate-300 px-4 py-2 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleRefreshRuns}
              disabled={isLoading}
            >
              {isLoading ? "Loading..." : "Refresh Runs"}
            </button>
          </div>
        </div>
      </div>

      <div className="card p-6 animate-rise" style={{ animationDelay: "210ms" }}>
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-coral">Supplier Workspace</p>
        <h2 className="mt-1 display-font text-2xl font-bold">Growth and Fulfillment Lane</h2>
        <p className="mt-1 text-sm text-slate-600">Use this lane to understand demand signals and keep your trust metrics strong.</p>

        <ul className="mt-4 space-y-3 text-sm text-slate-700">
          <li className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2">
            Improve quote readiness: keep MOQ, lead time, and compliance docs complete.
          </li>
          <li className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2">
            Maintain shipment visibility: update milestones and inspection artifacts quickly.
          </li>
          <li className="rounded-xl border border-slate-200 bg-white/70 px-3 py-2">
            Track trust posture: reduce dispute triggers and respond in lower than 4 hours.
          </li>
        </ul>
      </div>

      <div className="card p-6 lg:col-span-2 animate-rise" style={{ animationDelay: "240ms" }}>
        <h2 className="display-font text-2xl font-bold">Live Operational State</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 text-sm md:grid-cols-2">
          <p><span className="font-semibold">Tenant:</span> {tenantSummary}</p>
          <p><span className="font-semibold">API Key:</span> {maskedKey}</p>
          <p><span className="font-semibold">Last Async Run:</span> {lastRun}</p>
          <p><span className="font-semibold">Suppliers Found:</span> {supplierCount}</p>
          <p><span className="font-semibold">Runs Visible:</span> {runsCount}</p>
          <p><span className="font-semibold">DLQ Entries:</span> {dlqCount}</p>
        </div>
        <div
          className={`mt-4 rounded-xl px-3 py-2 text-sm font-semibold ${
            statusType === "success"
              ? "bg-green-100 text-green-800"
              : statusType === "error"
                ? "bg-red-100 text-red-800"
                : "bg-blue-100 text-blue-800"
          }`}
        >
          {status}
        </div>
      </div>
    </section>
  );
}

function toMessage(error: unknown): string {
  if (!(error instanceof Error)) return "Unknown error";
  try {
    const parsed = JSON.parse(error.message) as { message?: string };
    return parsed.message ?? error.message;
  } catch {
    return error.message;
  }
}
