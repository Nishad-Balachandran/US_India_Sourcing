export type TenantPlan = "starter" | "pro" | "enterprise";

export type WorkflowStatus = "queued" | "running" | "completed" | "failed";

export interface Tenant {
  id: string;
  name: string;
  email: string;
  plan: TenantPlan;
}
