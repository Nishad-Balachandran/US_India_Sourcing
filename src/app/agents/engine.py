from __future__ import annotations

import re
from datetime import datetime, timedelta
from uuid import uuid4

from app.core.models import (
    BuyerRequest,
    ComplianceChecklist,
    DisputeResolution,
    InspectionChecklist,
    LandedCostBreakdown,
    NegotiationGuardrails,
    NegotiationResult,
    NormalizedQuote,
    Quote,
    Requirement,
    ReorderSuggestion,
    RFQ,
    SampleWorkflow,
    ShipmentMilestone,
    ShipmentPlan,
    Supplier,
    SupplierGrowthAdvice,
    SupplierMatch,
    SupplierRiskProfile,
    TradeDocumentPack,
)
from app.core.scoring import delivery_confidence, risk_label, supplier_fit_score, supplier_risk_score
from app.data.suppliers import SUPPLIERS


class AISourcingCopilot:
    """Agent 1: Converts buyer intent into structured requirements and cost estimate context."""

    def build_requirement(self, req: BuyerRequest) -> Requirement:
        text = req.text.lower()
        material = "organic cotton" if "organic cotton" in text else "cotton"
        quantity = self._extract_quantity(text) or 10000
        private_label = "private label" in text or "branding" in text
        compliance = ["GOTS", "ISO 9001"]
        if "food" in text:
            compliance.append("FDA")
        if "kids" in text:
            compliance.append("CPSIA")

        return Requirement(
            product_name="organic cotton tote bags",
            material=material,
            quantity=quantity,
            packaging_requirements="Carton packed, moisture-protected, palletized",
            private_label=private_label,
            sample_required=True,
            target_delivery_days=req.target_delivery_days,
            target_unit_price_usd=req.target_unit_price_usd,
            compliance_needs=compliance,
            suggested_hs_code="4202.92",
        )

    @staticmethod
    def _extract_quantity(text: str) -> int | None:
        # Accept values such as 10000, 10,000, or 10 000 in buyer text.
        candidates = re.findall(r"\b\d{1,3}(?:[\s,]\d{3})*\b|\b\d+\b", text)
        if not candidates:
            return None
        normalized = candidates[0].replace(",", "").replace(" ", "")
        return int(normalized)


class AutonomousSupplierDiscoveryAgent:
    """Agent 2: Finds and ranks suppliers by fit, risk, price, and delivery confidence."""

    def discover(self, requirement: Requirement, top_n: int = 10) -> list[SupplierMatch]:
        matches: list[SupplierMatch] = []
        for supplier in SUPPLIERS:
            fit = supplier_fit_score(supplier, requirement)
            risk = supplier_risk_score(supplier)
            delivery = delivery_confidence(supplier, requirement.target_delivery_days)
            price_competitiveness = max(0.4, min(1.0, 2.4 / max(supplier.avg_unit_price_usd, 0.1)))
            ranking = round((0.4 * fit) + (0.25 * (risk / 100)) + (0.2 * delivery) + (0.15 * price_competitiveness), 4)

            reasons = [
                f"MOQ {supplier.min_order_qty} vs required {requirement.quantity}",
                f"Lead time {supplier.lead_time_days} days",
                f"Certifications: {', '.join(supplier.certifications)}",
                f"Risk score: {risk}",
            ]
            matches.append(
                SupplierMatch(
                    supplier=supplier,
                    fit_score=fit,
                    risk_score=risk,
                    delivery_confidence=delivery,
                    ranking_score=ranking,
                    reasons=reasons,
                )
            )

        return sorted(matches, key=lambda x: x.ranking_score, reverse=True)[:top_n]


class AIRFQAgent:
    """Agent 3: Asks follow-ups and drafts complete RFQ packets."""

    def create(self, buyer: BuyerRequest, requirement: Requirement) -> RFQ:
        questions = [
            "Do you need private labeling or custom brand tags?",
            "Do you want samples before bulk production?",
            "What are your packaging standards (carton markings, palletization, barcode)?",
            "Do you prefer FOB India pricing or delivered pricing to USA?",
        ]
        message = (
            f"Buyer {buyer.buyer_name} seeks {requirement.quantity} {requirement.product_name} "
            f"with target delivery in {requirement.target_delivery_days} days to {buyer.destination_city}, "
            f"{buyer.destination_country}. Share best unit pricing, MOQ, lead time, sample terms, "
            f"compliance docs, and freight options."
        )
        return RFQ(
            rfq_id=f"RFQ-{uuid4().hex[:8].upper()}",
            buyer_name=buyer.buyer_name,
            requirement=requirement,
            incoterm="FOB India",
            destination=f"{buyer.destination_city}, {buyer.destination_country}",
            questions=questions,
            draft_message=message,
            created_at=datetime.utcnow(),
        )


class QuoteComparisonAgent:
    """Agent 4: Normalizes and compares quotes with recommendation cues."""

    def collect_and_normalize(self, matches: list[SupplierMatch], requirement: Requirement) -> list[NormalizedQuote]:
        normalized: list[NormalizedQuote] = []
        for idx, m in enumerate(matches[:4], start=1):
            quote = Quote(
                quote_id=f"Q-{idx}",
                supplier_id=m.supplier.supplier_id,
                unit_price=round(m.supplier.avg_unit_price_usd * (0.98 + idx * 0.01), 2),
                moq=m.supplier.min_order_qty,
                lead_time_days=m.supplier.lead_time_days,
                sample_fee=75.0 + idx * 10,
                packaging_cost=0.08 + idx * 0.01,
                payment_terms="30/70",
                freight_terms="FOB India",
            )
            landed_cost = quote.unit_price + quote.packaging_cost + 0.34
            compliance_score = round(min(1.0, len(m.supplier.certifications) / 4), 2)
            strengths = []
            if idx == 1:
                strengths.append("Best overall fit")
            if quote.unit_price == min(q.avg_unit_price_usd for q in [mx.supplier for mx in matches[:4]]):
                strengths.append("Lowest price profile")
            if quote.lead_time_days == min(mx.supplier.lead_time_days for mx in matches[:4]):
                strengths.append("Fastest delivery")

            normalized.append(
                NormalizedQuote(
                    supplier_id=quote.supplier_id,
                    supplier_name=m.supplier.name,
                    unit_price=quote.unit_price,
                    moq=quote.moq,
                    lead_time_days=quote.lead_time_days,
                    compliance_score=compliance_score,
                    landed_cost_per_unit=round(landed_cost, 2),
                    strengths=strengths or ["Balanced offer"],
                )
            )

        return normalized

    def recommend(self, quotes: list[NormalizedQuote], priority: str = "balanced") -> str:
        if priority == "speed":
            return min(quotes, key=lambda q: q.lead_time_days).supplier_id
        if priority == "compliance":
            return max(quotes, key=lambda q: q.compliance_score).supplier_id
        if priority == "cost":
            return min(quotes, key=lambda q: q.landed_cost_per_unit).supplier_id

        return max(
            quotes,
            key=lambda q: (0.45 * (1 / q.landed_cost_per_unit)) + (0.3 * q.compliance_score) + (0.25 * (1 / q.lead_time_days)),
        ).supplier_id


class NegotiationAgent:
    """Agent 5: Negotiates within buyer guardrails."""

    def negotiate(self, quote: NormalizedQuote, guardrails: NegotiationGuardrails) -> NegotiationResult:
        candidate_price = max(guardrails.target_price, min(quote.unit_price - 0.08, guardrails.max_price))
        candidate_lead = min(quote.lead_time_days, guardrails.delivery_deadline_days)
        notes = [
            f"Started at {quote.unit_price:.2f}, closed at {candidate_price:.2f}",
            f"Maintained payment terms {guardrails.payment_terms}",
            "Requested production slot reservation and QA pre-approval",
        ]
        return NegotiationResult(
            supplier_id=quote.supplier_id,
            final_unit_price=round(candidate_price, 2),
            final_moq=quote.moq,
            final_lead_time_days=candidate_lead,
            final_payment_terms=guardrails.payment_terms,
            notes=notes,
        )


class SupplierRiskAgent:
    """Agent 6: Continuously scores supplier trust and operational risk."""

    def evaluate(self, supplier: Supplier) -> SupplierRiskProfile:
        score = supplier_risk_score(supplier)
        label = risk_label(score)
        factors = []
        if supplier.response_time_hours > 6:
            factors.append("Slow communication cadence")
        if supplier.quality_complaint_rate > 0.035:
            factors.append("Elevated quality complaint rate")
        if supplier.payment_disputes_last_12m > 0:
            factors.append("Recent payment dispute history")
        if supplier.on_time_delivery_rate < 0.92:
            factors.append("On-time delivery below trust threshold")

        if not factors:
            factors.append("No material risk anomalies")

        action = {
            "Low Risk": "Auto-approve with periodic monitoring",
            "Medium Risk": "Approve with enhanced milestone checks",
            "High Risk": "Require manual procurement review",
            "Needs Manual Review": "Block automation and escalate",
        }[label.value]

        return SupplierRiskProfile(
            supplier_id=supplier.supplier_id,
            score=score,
            label=label,
            risk_factors=factors,
            recommended_action=action,
        )


class LandedCostAgent:
    """Agent 7: Calculates true landed cost to US destination."""

    def estimate(self, supplier_id: str, negotiated_unit_price: float, quantity: int) -> LandedCostBreakdown:
        product_cost = negotiated_unit_price * quantity
        packaging = quantity * 0.09
        inspection = 350.0
        freight = quantity * 0.21
        insurance = product_cost * 0.004
        customs_duty = product_cost * 0.06
        tariffs = product_cost * 0.02
        brokerage = 280.0
        domestic_delivery = 520.0
        platform_fee = product_cost * 0.015
        total = product_cost + packaging + inspection + freight + insurance + customs_duty + tariffs + brokerage + domestic_delivery + platform_fee
        return LandedCostBreakdown(
            supplier_id=supplier_id,
            product_cost=round(product_cost, 2),
            packaging=round(packaging, 2),
            inspection=inspection,
            freight=round(freight, 2),
            insurance=round(insurance, 2),
            customs_duty=round(customs_duty, 2),
            tariffs=round(tariffs, 2),
            brokerage=brokerage,
            domestic_delivery=domestic_delivery,
            platform_fee=round(platform_fee, 2),
            total=round(total, 2),
        )


class ComplianceAgent:
    """Agent 8: Creates pre-order US import compliance checklist."""

    def validate(self, requirement: Requirement) -> ComplianceChecklist:
        documents = [
            "Commercial invoice",
            "Packing list",
            "Bill of lading",
            "Certificate of origin",
            "Importer security filing data",
        ]
        checks = ["HS code review", "Country of origin declaration"]

        if "FDA" in requirement.compliance_needs:
            checks.append("FDA registration and labeling check")
        if "CPSIA" in requirement.compliance_needs:
            checks.append("CPSIA lead and phthalate compliance")
        if requirement.product_name.lower().find("textile") >= 0 or requirement.product_name.lower().find("tote") >= 0:
            checks.append("Textile labeling compliance for US import")

        blockers = []
        if not requirement.suggested_hs_code:
            blockers.append("Missing HS code")

        return ComplianceChecklist(
            requirement_product=requirement.product_name,
            hs_code=requirement.suggested_hs_code,
            required_documents=documents,
            required_regulatory_checks=checks,
            blockers=blockers,
        )


class SampleOrderAgent:
    """Agent 9: Coordinates sample request and feedback loop."""

    def run(self, supplier_id: str) -> SampleWorkflow:
        return SampleWorkflow(
            supplier_id=supplier_id,
            sample_requested=True,
            sample_fee_paid=True,
            tracking_status="In transit from Mumbai to Dallas",
            buyer_feedback_questions=[
                "Was quality acceptable?",
                "Was packaging acceptable?",
                "Do colors/materials match approved specs?",
                "Proceed to bulk order?",
            ],
        )


class QualityInspectionAgent:
    """Agent 10: Generates product-tailored inspection checklists."""

    def create_checklist(self, category: str = "textiles") -> InspectionChecklist:
        if category == "textiles":
            checks = ["GSM", "Stitching", "Color match", "Labeling", "Packaging", "Quantity", "Defect rate"]
        else:
            checks = ["Dimensions", "Material", "Functional check", "Labeling", "Packaging", "Defect rate"]
        return InspectionChecklist(category=category, checks=checks, acceptable_defect_rate=0.025)


class TradeDocumentAgent:
    """Agent 11: Prepares and validates trade document set."""

    def build(self, supplier_id: str, buyer_name: str, quantity: int) -> TradeDocumentPack:
        po = {"po_number": f"PO-{uuid4().hex[:6].upper()}", "buyer": buyer_name, "quantity": str(quantity)}
        pi = {"pi_number": f"PI-{uuid4().hex[:6].upper()}", "supplier_id": supplier_id}
        ci = {"invoice_number": f"CI-{uuid4().hex[:6].upper()}", "currency": "USD"}
        pack = {"cartons": str(max(1, quantity // 120)), "net_weight_kg": str(round(quantity * 0.18, 1))}
        coo = {"origin": "India", "issuing_authority": "Local Chamber of Commerce"}
        bl = {"port_of_loading": "Nhava Sheva", "port_of_discharge": "Houston"}
        ins = {"coverage": "All-risk marine cargo", "insured_value": "110% of invoice value"}
        ir = {"status": "Pending", "agency": "Third-party QA"}

        inconsistencies = []
        if po["quantity"] == "0":
            inconsistencies.append("PO quantity cannot be zero")

        return TradeDocumentPack(
            purchase_order=po,
            proforma_invoice=pi,
            commercial_invoice=ci,
            packing_list=pack,
            certificate_of_origin=coo,
            bill_of_lading=bl,
            insurance_certificate=ins,
            inspection_report=ir,
            inconsistencies=inconsistencies,
        )


class ShipmentOrchestrationAgent:
    """Agent 12: Coordinates logistics from supplier through US delivery."""

    def orchestrate(self, supplier_id: str) -> ShipmentPlan:
        today = datetime.utcnow()
        milestones = [
            ShipmentMilestone(stage="Supplier pickup", status="Scheduled", eta=(today + timedelta(days=2)).date().isoformat()),
            ShipmentMilestone(stage="Export clearance", status="Pending", eta=(today + timedelta(days=5)).date().isoformat()),
            ShipmentMilestone(stage="Ocean freight", status="Pending", eta=(today + timedelta(days=23)).date().isoformat()),
            ShipmentMilestone(stage="US customs", status="Pending", eta=(today + timedelta(days=29)).date().isoformat()),
            ShipmentMilestone(stage="Final delivery", status="Pending", eta=(today + timedelta(days=35)).date().isoformat()),
        ]
        alerts = [
            "Alert if shipment delayed at port by >24h",
            "Alert on document mismatch",
            "Alert if customs duty estimate changes by >5%",
        ]
        return ShipmentPlan(supplier_id=supplier_id, mode="Ocean", milestones=milestones, alerts=alerts)


class DisputeResolutionAgent:
    """Agent 13: Recommends dispute outcomes based on evidence."""

    def evaluate_template(self) -> DisputeResolution:
        return DisputeResolution(
            recommendation="Partial refund",
            confidence=0.78,
            rationale=[
                "Inspection report indicates minor spec deviation",
                "Delivery proof confirms full quantity delivered",
                "Contract allows partial remedy for non-critical defects",
            ],
        )


class ReorderAgent:
    """Agent 14: Predicts reorder timing and drafts replenishment action."""

    def suggest(self, buyer_name: str, product_name: str, last_order_qty: int = 5000, days_since_last: int = 60) -> ReorderSuggestion:
        suggested_quantity = int(last_order_qty * 1.15)
        msg = (
            f"You ordered {last_order_qty} units {days_since_last} days ago. "
            f"Recommended reorder now for {suggested_quantity} units to avoid stockout risk."
        )
        return ReorderSuggestion(
            buyer_name=buyer_name,
            product_name=product_name,
            suggested_quantity=suggested_quantity,
            message=msg,
        )


class SupplierGrowthAgent:
    """Agent 15: Improves supplier competitiveness and trust visibility."""

    def advise(self, supplier: Supplier) -> SupplierGrowthAdvice:
        advice = []
        if supplier.response_time_hours > 4:
            advice.append("Improve quote response speed to under 4 hours")
        if "FDA" not in supplier.certifications:
            advice.append("Add FDA-related documentation to qualify for more US buyers")
        if supplier.min_order_qty > 2500:
            advice.append("Offer lower trial MOQ for first-time US buyers")
        advice.append("Upload richer product photos and production line videos")
        return SupplierGrowthAdvice(supplier_id=supplier.supplier_id, advice=advice)
