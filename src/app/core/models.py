from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional

from pydantic import BaseModel, Field


class RiskLabel(str, Enum):
    LOW = "Low Risk"
    MEDIUM = "Medium Risk"
    HIGH = "High Risk"
    MANUAL_REVIEW = "Needs Manual Review"


class BuyerRequest(BaseModel):
    buyer_name: str = Field(..., description="US buyer name")
    text: str = Field(..., description="Natural language sourcing request")
    destination_city: str = Field(default="Dallas")
    destination_country: str = Field(default="USA")
    target_delivery_days: int = Field(default=45)
    target_unit_price_usd: Optional[float] = None


class Requirement(BaseModel):
    product_name: str
    material: Optional[str] = None
    quantity: int
    packaging_requirements: Optional[str] = None
    private_label: bool = False
    sample_required: bool = True
    target_delivery_days: int
    target_unit_price_usd: Optional[float] = None
    compliance_needs: List[str] = Field(default_factory=list)
    suggested_hs_code: str


class Supplier(BaseModel):
    supplier_id: str
    name: str
    country: str = "India"
    city: str
    categories: List[str]
    certifications: List[str]
    min_order_qty: int
    monthly_capacity: int
    lead_time_days: int
    avg_unit_price_usd: float
    export_shipments_last_12m: int
    on_time_delivery_rate: float
    quality_complaint_rate: float
    response_time_hours: int
    payment_disputes_last_12m: int
    past_us_shipments: int


class SupplierMatch(BaseModel):
    supplier: Supplier
    fit_score: float
    risk_score: float
    delivery_confidence: float
    ranking_score: float
    reasons: List[str]


class RFQ(BaseModel):
    rfq_id: str
    buyer_name: str
    requirement: Requirement
    incoterm: str
    destination: str
    questions: List[str]
    draft_message: str
    created_at: datetime


class Quote(BaseModel):
    quote_id: str
    supplier_id: str
    currency: str = "USD"
    unit_price: float
    moq: int
    lead_time_days: int
    sample_fee: float
    packaging_cost: float
    payment_terms: str
    freight_terms: str


class NormalizedQuote(BaseModel):
    supplier_id: str
    supplier_name: str
    unit_price: float
    moq: int
    lead_time_days: int
    compliance_score: float
    landed_cost_per_unit: float
    strengths: List[str]


class NegotiationGuardrails(BaseModel):
    target_price: float
    max_price: float
    delivery_deadline_days: int
    payment_terms: str


class NegotiationResult(BaseModel):
    supplier_id: str
    final_unit_price: float
    final_moq: int
    final_lead_time_days: int
    final_payment_terms: str
    notes: List[str]


class SupplierRiskProfile(BaseModel):
    supplier_id: str
    score: float
    label: RiskLabel
    risk_factors: List[str]
    recommended_action: str


class LandedCostBreakdown(BaseModel):
    supplier_id: str
    product_cost: float
    packaging: float
    inspection: float
    freight: float
    insurance: float
    customs_duty: float
    tariffs: float
    brokerage: float
    domestic_delivery: float
    platform_fee: float
    total: float


class ComplianceChecklist(BaseModel):
    requirement_product: str
    hs_code: str
    required_documents: List[str]
    required_regulatory_checks: List[str]
    blockers: List[str]


class SampleWorkflow(BaseModel):
    supplier_id: str
    sample_requested: bool
    sample_fee_paid: bool
    tracking_status: str
    buyer_feedback_questions: List[str]


class InspectionChecklist(BaseModel):
    category: str
    checks: List[str]
    acceptable_defect_rate: float


class TradeDocumentPack(BaseModel):
    purchase_order: Dict[str, str]
    proforma_invoice: Dict[str, str]
    commercial_invoice: Dict[str, str]
    packing_list: Dict[str, str]
    certificate_of_origin: Dict[str, str]
    bill_of_lading: Dict[str, str]
    insurance_certificate: Dict[str, str]
    inspection_report: Dict[str, str]
    inconsistencies: List[str]


class ShipmentMilestone(BaseModel):
    stage: str
    status: str
    eta: str


class ShipmentPlan(BaseModel):
    supplier_id: str
    mode: str
    milestones: List[ShipmentMilestone]
    alerts: List[str]


class DisputeResolution(BaseModel):
    recommendation: str
    confidence: float
    rationale: List[str]


class ReorderSuggestion(BaseModel):
    buyer_name: str
    product_name: str
    suggested_quantity: int
    message: str


class SupplierGrowthAdvice(BaseModel):
    supplier_id: str
    advice: List[str]


class EndToEndResult(BaseModel):
    buyer_request: BuyerRequest
    requirement: Requirement
    supplier_shortlist: List[SupplierMatch]
    rfq: RFQ
    quotes: List[NormalizedQuote]
    recommended_supplier: str
    negotiation_result: NegotiationResult
    supplier_risk: SupplierRiskProfile
    landed_cost: LandedCostBreakdown
    compliance: ComplianceChecklist
    sample_workflow: SampleWorkflow
    inspection: InspectionChecklist
    documents: TradeDocumentPack
    shipment: ShipmentPlan
    dispute_resolution_template: DisputeResolution
    reorder_suggestion: ReorderSuggestion
    supplier_growth_advice: SupplierGrowthAdvice
