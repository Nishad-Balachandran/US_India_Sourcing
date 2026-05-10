import { createHumanApproval, listHumanApprovals, type HumanApproval } from "./api";

export type BuyerWorkflowState = {
  apiKey: string;
  buyerName: string;
  buyerEmail: string;
  buyerCountry: string;
  requestText: string;
  targetDeliveryDays: number;
  runId: string;
  selectedSuppliers: string[];
  shortlistedSuppliers: string[];
  missingAnswers: Record<string, string>;
  decisionAction: "sample" | "order" | "";
  decisionSupplier: string;
  decisionNotes: string;
  humanDecisions: HumanDecision[];
  updatedAt: string;
};

export type HumanDecision = {
  id: string;
  workflow: string;
  action: string;
  reviewer: string;
  reviewerRole: string;
  note: string;
  approved: boolean;
  timestamp: string;
};

const STORAGE_KEY = "huhu_buyer_workflow_state";

const defaultState: BuyerWorkflowState = {
  apiKey: "",
  buyerName: "",
  buyerEmail: "",
  buyerCountry: "United States",
  requestText: "",
  targetDeliveryDays: 45,
  runId: "",
  selectedSuppliers: [],
  shortlistedSuppliers: [],
  missingAnswers: {},
  decisionAction: "",
  decisionSupplier: "",
  decisionNotes: "",
  humanDecisions: [],
  updatedAt: "",
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadBuyerWorkflowState(): BuyerWorkflowState {
  if (!canUseStorage()) {
    return { ...defaultState };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<BuyerWorkflowState>) : {};
    const fallbackApiKey = window.localStorage.getItem("huhu_api_key") ?? "";
    const fallbackRunId = window.localStorage.getItem("huhu_last_run_id") ?? "";

    return {
      ...defaultState,
      ...parsed,
      apiKey: (parsed.apiKey ?? fallbackApiKey ?? "").trim(),
      runId: parsed.runId ?? fallbackRunId ?? "",
      selectedSuppliers: Array.isArray(parsed.selectedSuppliers) ? parsed.selectedSuppliers : [],
      shortlistedSuppliers: Array.isArray(parsed.shortlistedSuppliers) ? parsed.shortlistedSuppliers : [],
      missingAnswers: parsed.missingAnswers && typeof parsed.missingAnswers === "object" ? parsed.missingAnswers : {},
      humanDecisions: Array.isArray(parsed.humanDecisions) ? parsed.humanDecisions : [],
      targetDeliveryDays:
        typeof parsed.targetDeliveryDays === "number" && Number.isFinite(parsed.targetDeliveryDays)
          ? parsed.targetDeliveryDays
          : 45,
    };
  } catch {
    return { ...defaultState };
  }
}

export function saveBuyerWorkflowState(patch: Partial<BuyerWorkflowState>): BuyerWorkflowState {
  const current = loadBuyerWorkflowState();
  const next: BuyerWorkflowState = {
    ...current,
    ...patch,
    apiKey: (patch.apiKey ?? current.apiKey ?? "").trim(),
    updatedAt: new Date().toISOString(),
  };

  if (canUseStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (next.apiKey) {
      window.localStorage.setItem("huhu_api_key", next.apiKey);
    }
    if (next.runId) {
      window.localStorage.setItem("huhu_last_run_id", next.runId);
      window.localStorage.setItem("huhu_last_run", `${next.runId} (queued)`);
    }
  }

  return next;
}

export function recentHumanDecisions(limit = 8): HumanDecision[] {
  const state = loadBuyerWorkflowState();
  const sorted = [...state.humanDecisions].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return sorted.slice(0, limit);
}

export async function loadBackendHumanApprovals(limit = 50): Promise<HumanApproval[]> {
  const state = loadBuyerWorkflowState();
  const apiKey = state.apiKey.trim();
  if (!apiKey) return [];
  try {
    const response = await listHumanApprovals(apiKey, limit);
    return response.approvals;
  } catch {
    return [];
  }
}

export async function requestHumanApprovalToken(
  apiKey: string,
  workflow: string,
  action: string,
  runId?: string,
): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const reviewer = window.prompt(`Human approval required for ${workflow}.\nAction: ${action}\nEnter reviewer name:`)?.trim() ?? "";
  if (!reviewer) return null;

  const reviewerRole =
    window.prompt(
      "Enter reviewer role (buyer_manager, supplier_manager, ops_admin, compliance_officer, finance_controller):",
      "ops_admin",
    )?.trim() ?? "";
  const allowedRoles = new Set([
    "buyer_manager",
    "supplier_manager",
    "ops_admin",
    "compliance_officer",
    "finance_controller",
  ]);
  if (!allowedRoles.has(reviewerRole)) {
    window.alert("Invalid reviewer role. Approval cancelled.");
    return null;
  }

  const note = window.prompt("Enter approval note (why this action is allowed):")?.trim() ?? "";
  if (!note) return null;

  const confirmed = window.confirm(
    `Confirm human approval?\nWorkflow: ${workflow}\nAction: ${action}\nReviewer: ${reviewer}\nRole: ${reviewerRole}\nNote: ${note}`,
  );
  if (!confirmed) {
    return null;
  }

  const current = loadBuyerWorkflowState();
  const decision: HumanDecision = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    workflow,
    action,
    reviewer,
    reviewerRole,
    note,
    approved: true,
    timestamp: new Date().toISOString(),
  };

  saveBuyerWorkflowState({
    humanDecisions: [...current.humanDecisions, decision].slice(-200),
  });

  const normalizedApiKey = apiKey.trim();
  if (!normalizedApiKey) {
    return null;
  }

  const response = await createHumanApproval(normalizedApiKey, {
    workflow,
    action,
    reviewerName: reviewer,
    reviewerRole,
    note,
    approved: true,
    runId,
    metadata: {
      source: "frontend-hitl-token",
      localDecisionId: decision.id,
    },
  });

  return response.approval.id;
}

export function requireHumanApproval(workflow: string, action: string): boolean {
  if (typeof window === "undefined") return true;

  const reviewer = window.prompt(`Human approval required for ${workflow}.\nAction: ${action}\nEnter reviewer name:`)?.trim() ?? "";
  if (!reviewer) {
    return false;
  }

  const reviewerRole =
    window.prompt(
      "Enter reviewer role (buyer_manager, supplier_manager, ops_admin, compliance_officer, finance_controller):",
      "ops_admin",
    )?.trim() ?? "";
  const allowedRoles = new Set([
    "buyer_manager",
    "supplier_manager",
    "ops_admin",
    "compliance_officer",
    "finance_controller",
  ]);
  if (!allowedRoles.has(reviewerRole)) {
    window.alert("Invalid reviewer role. Approval cancelled.");
    return false;
  }

  const note = window.prompt("Enter approval note (why this action is allowed):")?.trim() ?? "";
  if (!note) {
    return false;
  }

  const confirmed = window.confirm(
    `Confirm human approval?\nWorkflow: ${workflow}\nAction: ${action}\nReviewer: ${reviewer}\nNote: ${note}`,
  );

  const current = loadBuyerWorkflowState();
  const decision: HumanDecision = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    workflow,
    action,
    reviewer,
    reviewerRole,
    note,
    approved: confirmed,
    timestamp: new Date().toISOString(),
  };

  const next = saveBuyerWorkflowState({
    humanDecisions: [...current.humanDecisions, decision].slice(-200),
  });

  const apiKey = next.apiKey.trim();
  if (apiKey) {
    void createHumanApproval(apiKey, {
      workflow,
      action,
      reviewerName: reviewer,
      reviewerRole,
      note,
      approved: confirmed,
      runId: next.runId || undefined,
      metadata: {
        source: "frontend-hitl",
        localDecisionId: decision.id,
      },
    }).catch(() => {
      // Local decision is still preserved even when backend audit sync fails.
    });
  }

  return confirmed;
}

type AnyRecord = Record<string, unknown>;

function asRecord(value: unknown): AnyRecord | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as AnyRecord;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function textOf(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function numberOf(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export type SupplierMatch = {
  name: string;
  city: string;
  score: number | null;
  leadTimeDays: number | null;
};

export type NormalizedQuote = {
  supplier: string;
  unitPriceUsd: number | null;
  freightUsd: number | null;
  totalUsd: number | null;
  leadTimeDays: number | null;
};

export type ComplianceRisk = {
  risk: string;
  severity: "low" | "medium" | "high";
  mitigation: string;
};

export type WorkflowInsights = {
  supplierMatches: SupplierMatch[];
  quotes: NormalizedQuote[];
  landedCostTotalUsd: number | null;
  complianceRisks: ComplianceRisk[];
};

export function parseWorkflowInsights(resultJson?: string | null): WorkflowInsights {
  const empty: WorkflowInsights = {
    supplierMatches: [],
    quotes: [],
    landedCostTotalUsd: null,
    complianceRisks: [],
  };

  if (!resultJson) return empty;

  let payload: AnyRecord;
  try {
    payload = JSON.parse(resultJson) as AnyRecord;
  } catch {
    return empty;
  }

  const supplierMatches: SupplierMatch[] = asArray(payload.supplierShortlist).map((entry) => {
    const row = asRecord(entry);
    const supplier = asRecord(row?.supplier);
    const supplierName = textOf(supplier?.name) || textOf(row?.name) || "Unknown supplier";
    const city = textOf(supplier?.city) || textOf(row?.city) || "-";
    const score = numberOf(row?.matchScore) ?? numberOf(row?.score);
    const leadTime = numberOf(row?.leadTimeDays) ?? numberOf(supplier?.leadTimeDays);
    return { name: supplierName, city, score, leadTimeDays: leadTime };
  });

  const quotes: NormalizedQuote[] = asArray(payload.quotes).map((entry, index) => {
    const row = asRecord(entry);
    const supplier = textOf(row?.supplierName) || textOf(row?.supplier) || `Supplier ${index + 1}`;
    const unitPriceUsd = numberOf(row?.unitPriceUsd) ?? numberOf(row?.unitPrice);
    const freightUsd = numberOf(row?.freightUsd) ?? numberOf(row?.shippingUsd);
    const totalUsd = numberOf(row?.totalUsd) ?? (unitPriceUsd !== null && freightUsd !== null ? unitPriceUsd + freightUsd : null);
    const leadTimeDays = numberOf(row?.leadTimeDays);
    return { supplier, unitPriceUsd, freightUsd, totalUsd, leadTimeDays };
  });

  const landedCost = asRecord(payload.landedCost);
  const landedCostTotalUsd = numberOf(landedCost?.total) ?? numberOf(landedCost?.totalUsd);

  const compliance = asRecord(payload.compliance);
  const blockers = asArray(compliance?.blockers);
  const complianceRisks: ComplianceRisk[] = blockers.map((entry, index) => {
    if (typeof entry === "string") {
      return {
        risk: entry,
        severity: "medium",
        mitigation: "Resolve blocker before supplier award",
      };
    }

    const row = asRecord(entry);
    const rawSeverity = textOf(row?.severity).toLowerCase();
    const severity: "low" | "medium" | "high" = rawSeverity === "high" || rawSeverity === "low" ? rawSeverity : "medium";
    return {
      risk: textOf(row?.risk) || textOf(row?.message) || `Compliance blocker ${index + 1}`,
      severity,
      mitigation: textOf(row?.mitigation) || "Resolve blocker before supplier award",
    };
  });

  return {
    supplierMatches,
    quotes,
    landedCostTotalUsd,
    complianceRisks,
  };
}
