export type SupplierWorkflowState = {
  supplierName: string;
  supplierEmail: string;
  supplierCity: string;
  businessDetailsUploaded: boolean;
  verificationStatus: "pending" | "verified" | "rejected";
  catalogItems: number;
  listingRecommendationsGenerated: boolean;
  rfqInboxCount: number;
  quotePrepared: boolean;
  negotiationActive: boolean;
  orderId: string;
  documentsUploaded: number;
  productionStatusUpdates: number;
  updatedAt: string;
};

const STORAGE_KEY = "huhu_supplier_workflow_state";

const defaultState: SupplierWorkflowState = {
  supplierName: "",
  supplierEmail: "",
  supplierCity: "",
  businessDetailsUploaded: false,
  verificationStatus: "pending",
  catalogItems: 0,
  listingRecommendationsGenerated: false,
  rfqInboxCount: 0,
  quotePrepared: false,
  negotiationActive: false,
  orderId: "",
  documentsUploaded: 0,
  productionStatusUpdates: 0,
  updatedAt: "",
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadSupplierWorkflowState(): SupplierWorkflowState {
  if (!canUseStorage()) return { ...defaultState };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<SupplierWorkflowState>) : {};
    return {
      ...defaultState,
      ...parsed,
      verificationStatus:
        parsed.verificationStatus === "verified" || parsed.verificationStatus === "rejected"
          ? parsed.verificationStatus
          : "pending",
      catalogItems: typeof parsed.catalogItems === "number" ? parsed.catalogItems : 0,
      rfqInboxCount: typeof parsed.rfqInboxCount === "number" ? parsed.rfqInboxCount : 0,
      documentsUploaded: typeof parsed.documentsUploaded === "number" ? parsed.documentsUploaded : 0,
      productionStatusUpdates:
        typeof parsed.productionStatusUpdates === "number" ? parsed.productionStatusUpdates : 0,
    };
  } catch {
    return { ...defaultState };
  }
}

export function saveSupplierWorkflowState(
  patch: Partial<SupplierWorkflowState>,
): SupplierWorkflowState {
  const current = loadSupplierWorkflowState();
  const next: SupplierWorkflowState = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  if (canUseStorage()) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  return next;
}
