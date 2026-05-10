const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:4100";
const API_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? 15000);

function isJsonResponse(contentType: string | null) {
  return Boolean(contentType && contentType.toLowerCase().includes("application/json"));
}

function normalizeErrorMessage(payload: unknown, status: number): string {
  if (typeof payload === "string" && payload.trim()) return payload.trim();
  if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (typeof obj.message === "string" && obj.message.trim()) return obj.message.trim();
    if (Array.isArray(obj.message)) {
      const parts = obj.message.filter((entry): entry is string => typeof entry === "string");
      if (parts.length > 0) return parts.join("; ");
    }
    if (typeof obj.error === "string" && obj.error.trim()) return obj.error.trim();
  }
  return `Request failed with ${status}`;
}

export type TenantRegistrationResponse = {
  tenantId: string;
  apiKey: string;
  existingTenant?: boolean;
};

export type WorkflowRun = {
  id: string;
  status: string;
  buyerName?: string;
  requestText?: string;
  resultJson?: string | null;
  createdAt?: string;
  updatedAt?: string;
  error?: string | null;
};

export type RoleChatResponse = {
  role: "buyer" | "supplier";
  workflowType: string;
  trigger: string;
  runId: string;
  status: string;
  executorMode?: string;
  assistantMessage: string;
  nextActions?: string[];
  matchedSupplierCount?: number;
};

export type HumanApproval = {
  id: string;
  workflow: string;
  action: string;
  reviewerName: string;
  reviewerRole: string;
  note: string;
  approved: boolean;
  runId?: string | null;
  metadataJson?: string | null;
  createdAt: string;
};

export type SupplierRfq = {
  id: string;
  buyer: string;
  product: string;
  quantity: number;
  deliveryDays: number;
  status: "new" | "reviewing" | "quoted" | string;
  createdAt?: string;
};

export type SupplierOrder = {
  id: string;
  buyer: string;
  product: string;
  quantity: number;
  status: "new" | "accepted" | string;
  createdAt?: string;
};

type RequestOptions = {
  method?: "GET" | "POST";
  apiKey?: string;
  approvalId?: string;
  body?: unknown;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "content-type": "application/json",
  };
  const normalizedApiKey = options.apiKey?.trim();
  if (normalizedApiKey) {
    headers["x-api-key"] = normalizedApiKey;
  }
  const normalizedApprovalId = options.approvalId?.trim();
  if (normalizedApprovalId) {
    headers["x-human-approval-id"] = normalizedApprovalId;
  }

  const controller = new AbortController();
  const timeout = Number.isFinite(API_TIMEOUT_MS) && API_TIMEOUT_MS > 0 ? API_TIMEOUT_MS : 15000;
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(`${API_URL}/api/v1${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: controller.signal,
    });

    const contentType = res.headers.get("content-type");
    const payload = isJsonResponse(contentType) ? await res.json() : await res.text();

    if (!res.ok) {
      throw new Error(normalizeErrorMessage(payload, res.status));
    }

    return payload as T;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Request timed out after ${timeout}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function health() {
  return request<{ status: string; service: string; timestamp?: string }>("/health");
}

export async function registerTenant(input: {
  name: string;
  email: string;
  plan: "starter" | "pro" | "enterprise";
}) {
  return request<TenantRegistrationResponse>("/tenants/register", {
    method: "POST",
    body: input,
  });
}

export async function getTenantMe(apiKey: string) {
  return request<{
    id: string;
    name: string;
    email: string;
    plan: string;
    createdAt: string;
  }>("/tenants/me", { apiKey });
}

export async function searchSuppliers(apiKey: string, query: string, limit = 10) {
  return request<{ suppliers: Array<Record<string, unknown>> }>(
    `/suppliers/search?q=${encodeURIComponent(query)}&limit=${limit}`,
    { apiKey },
  );
}

export async function runWorkflowAsync(
  apiKey: string,
  payload: {
    buyerName: string;
    requestText: string;
    targetDeliveryDays?: number;
    targetUnitPriceUsd?: number;
  },
  approvalId?: string,
) {
  return request<{ runId: string; status: string; executorMode: string }>("/workflow/end-to-end/async", {
    method: "POST",
    apiKey,
    approvalId,
    body: payload,
  });
}

export async function listRuns(apiKey: string) {
  return request<{ runs: WorkflowRun[] }>("/workflow/runs?limit=20", { apiKey });
}

export async function listDeadLetterQueue(apiKey: string) {
  return request<{ deadLetterRuns: Array<Record<string, unknown>> }>(
    "/workflow/dead-letter-queue?limit=20",
    { apiKey },
  );
}

export async function getRun(apiKey: string, runId: string) {
  return request<WorkflowRun>(`/workflow/runs/${encodeURIComponent(runId)}`, { apiKey });
}

export async function submitRoleChat(
  apiKey: string,
  payload: { role: "buyer" | "supplier"; message: string; actorName?: string },
  approvalId?: string,
) {
  return request<RoleChatResponse>("/chat/submit", {
    method: "POST",
    apiKey,
    approvalId,
    body: payload,
  });
}

export async function createHumanApproval(
  apiKey: string,
  payload: {
    workflow: string;
    action: string;
    reviewerName: string;
    reviewerRole: string;
    note: string;
    approved: boolean;
    runId?: string;
    metadata?: Record<string, unknown>;
  },
) {
  return request<{ approval: HumanApproval }>("/workflow/human-approvals", {
    method: "POST",
    apiKey,
    body: payload,
  });
}

export async function listHumanApprovals(apiKey: string, limit = 50) {
  return request<{ approvals: HumanApproval[] }>(`/workflow/human-approvals?limit=${limit}`, {
    apiKey,
  });
}

export async function listSupplierRfqs(apiKey: string, limit = 20) {
  return request<{ rfqs: SupplierRfq[] }>(`/supplier/rfqs?limit=${limit}`, {
    apiKey,
  });
}

export async function markSupplierRfqReviewing(apiKey: string, rfqId: string, approvalId: string) {
  return request<{ rfq: SupplierRfq }>(`/supplier/rfqs/${encodeURIComponent(rfqId)}/review`, {
    method: "POST",
    apiKey,
    approvalId,
  });
}

export async function createSupplierQuoteDraft(
  apiKey: string,
  payload: { rfqId: string; summary: string },
  approvalId: string,
) {
  return request<{
    quote: { id: string; rfqId: string; summary: string; draftText: string; createdAt: string };
    createdOrder: SupplierOrder;
  }>("/supplier/quotes/draft", {
    method: "POST",
    apiKey,
    approvalId,
    body: payload,
  });
}

export async function listSupplierOrders(apiKey: string, limit = 20) {
  return request<{ orders: SupplierOrder[] }>(`/supplier/orders?limit=${limit}`, {
    apiKey,
  });
}

export async function acceptSupplierOrder(apiKey: string, orderId: string, approvalId: string) {
  return request<{ order: SupplierOrder }>(`/supplier/orders/${encodeURIComponent(orderId)}/accept`, {
    method: "POST",
    apiKey,
    approvalId,
  });
}
