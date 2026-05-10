from __future__ import annotations

from app.core.models import Requirement, RiskLabel, Supplier


def supplier_fit_score(supplier: Supplier, requirement: Requirement) -> float:
    category_match = 1.0 if requirement.product_name.lower() in " ".join(supplier.categories).lower() else 0.5
    qty_match = min(1.0, supplier.monthly_capacity / max(requirement.quantity, 1))
    moq_match = 1.0 if supplier.min_order_qty <= requirement.quantity else 0.4
    lead_time_match = 1.0 if supplier.lead_time_days <= requirement.target_delivery_days else 0.5
    cert_match = min(1.0, len(set(supplier.certifications) & set(requirement.compliance_needs)) / 2.0) if requirement.compliance_needs else 0.8
    return round((0.25 * category_match) + (0.2 * qty_match) + (0.2 * moq_match) + (0.2 * lead_time_match) + (0.15 * cert_match), 4)


def supplier_risk_score(supplier: Supplier) -> float:
    score = 100.0
    score -= (1 - supplier.on_time_delivery_rate) * 35
    score -= supplier.quality_complaint_rate * 250
    score -= min(15, supplier.response_time_hours * 0.8)
    score -= min(20, supplier.payment_disputes_last_12m * 8)
    score += min(10, supplier.export_shipments_last_12m / 30)
    return round(max(0, min(100, score)), 2)


def risk_label(score: float) -> RiskLabel:
    if score >= 82:
        return RiskLabel.LOW
    if score >= 65:
        return RiskLabel.MEDIUM
    if score >= 45:
        return RiskLabel.HIGH
    return RiskLabel.MANUAL_REVIEW


def delivery_confidence(supplier: Supplier, required_days: int) -> float:
    lead_component = 1.0 if supplier.lead_time_days <= required_days else max(0.2, required_days / supplier.lead_time_days)
    return round((0.65 * supplier.on_time_delivery_rate) + (0.35 * lead_component), 3)
