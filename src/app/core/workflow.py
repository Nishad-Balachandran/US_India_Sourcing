from __future__ import annotations

from app.agents.engine import (
    AIRFQAgent,
    AISourcingCopilot,
    AutonomousSupplierDiscoveryAgent,
    ComplianceAgent,
    DisputeResolutionAgent,
    LandedCostAgent,
    NegotiationAgent,
    QualityInspectionAgent,
    QuoteComparisonAgent,
    ReorderAgent,
    SampleOrderAgent,
    ShipmentOrchestrationAgent,
    SupplierGrowthAgent,
    SupplierRiskAgent,
    TradeDocumentAgent,
)
from app.core.models import BuyerRequest, EndToEndResult, NegotiationGuardrails


class SourcingPlatformOrchestrator:
    """End-to-end trust-first orchestration for US-India B2B sourcing."""

    def __init__(self) -> None:
        self.sourcing = AISourcingCopilot()
        self.discovery = AutonomousSupplierDiscoveryAgent()
        self.rfq = AIRFQAgent()
        self.quote_compare = QuoteComparisonAgent()
        self.negotiate = NegotiationAgent()
        self.risk = SupplierRiskAgent()
        self.landed = LandedCostAgent()
        self.compliance = ComplianceAgent()
        self.sample = SampleOrderAgent()
        self.inspection = QualityInspectionAgent()
        self.docs = TradeDocumentAgent()
        self.shipment = ShipmentOrchestrationAgent()
        self.dispute = DisputeResolutionAgent()
        self.reorder = ReorderAgent()
        self.growth = SupplierGrowthAgent()

    def run_end_to_end(self, buyer_request: BuyerRequest) -> EndToEndResult:
        requirement = self.sourcing.build_requirement(buyer_request)
        shortlist = self.discovery.discover(requirement, top_n=10)
        rfq = self.rfq.create(buyer_request, requirement)
        quotes = self.quote_compare.collect_and_normalize(shortlist, requirement)

        recommended_supplier_id = self.quote_compare.recommend(quotes, priority="balanced")
        chosen_quote = next(q for q in quotes if q.supplier_id == recommended_supplier_id)
        chosen_supplier = next(m.supplier for m in shortlist if m.supplier.supplier_id == recommended_supplier_id)

        guardrails = NegotiationGuardrails(
            target_price=buyer_request.target_unit_price_usd or 2.10,
            max_price=(buyer_request.target_unit_price_usd + 0.30) if buyer_request.target_unit_price_usd else 2.40,
            delivery_deadline_days=buyer_request.target_delivery_days,
            payment_terms="30/70",
        )
        negotiation = self.negotiate.negotiate(chosen_quote, guardrails)

        risk_profile = self.risk.evaluate(chosen_supplier)
        landed_cost = self.landed.estimate(chosen_supplier.supplier_id, negotiation.final_unit_price, requirement.quantity)
        compliance = self.compliance.validate(requirement)
        sample_workflow = self.sample.run(chosen_supplier.supplier_id)
        inspection = self.inspection.create_checklist("textiles")
        docs = self.docs.build(chosen_supplier.supplier_id, buyer_request.buyer_name, requirement.quantity)
        shipment = self.shipment.orchestrate(chosen_supplier.supplier_id)
        dispute_template = self.dispute.evaluate_template()
        reorder = self.reorder.suggest(buyer_request.buyer_name, requirement.product_name)
        growth = self.growth.advise(chosen_supplier)

        return EndToEndResult(
            buyer_request=buyer_request,
            requirement=requirement,
            supplier_shortlist=shortlist,
            rfq=rfq,
            quotes=quotes,
            recommended_supplier=recommended_supplier_id,
            negotiation_result=negotiation,
            supplier_risk=risk_profile,
            landed_cost=landed_cost,
            compliance=compliance,
            sample_workflow=sample_workflow,
            inspection=inspection,
            documents=docs,
            shipment=shipment,
            dispute_resolution_template=dispute_template,
            reorder_suggestion=reorder,
            supplier_growth_advice=growth,
        )
