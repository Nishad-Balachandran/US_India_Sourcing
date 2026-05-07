"""LangGraph-powered agent workflow for trade sourcing recommendations.

This module builds a deterministic, tool-like agent graph that can be executed
without external LLM credentials. It provides a practical foundation that can be
later upgraded with a chat model node if desired.
"""

from __future__ import annotations

import re
from typing import Any, Dict, List, TypedDict

try:
    from langgraph.graph import END, START, StateGraph

    LANGGRAPH_AVAILABLE = True
except Exception:
    END = "END"
    START = "START"
    StateGraph = None
    LANGGRAPH_AVAILABLE = False


class AgentGraphState(TypedDict, total=False):
    requirement: str
    industry: str
    budget: str
    parsed: Dict[str, Any]
    ranked_suppliers: List[Dict[str, Any]]
    reasoning: Dict[str, Any]
    response: Dict[str, Any]


def _parse_number(text: str) -> float:
    if not text:
        return 0.0
    match = re.search(r"\$\s*(\d+(?:\.\d+)?)", text)
    if match:
        return float(match.group(1))
    match = re.search(r"(\d+(?:\.\d+)?)", text)
    return float(match.group(1)) if match else 0.0


def _parse_brief_node(state: AgentGraphState) -> AgentGraphState:
    requirement = state.get("requirement", "")
    quantity_match = re.search(r"(\d[\d,]*)\s*(units|unit|pcs|pieces|kg|tons?|sets?)", requirement, re.IGNORECASE)
    budget_per_unit = _parse_number(requirement) or _parse_number(state.get("budget", ""))

    quantity = int(quantity_match.group(1).replace(",", "")) if quantity_match else 0
    quantity_unit = quantity_match.group(2).lower() if quantity_match else "units"

    cleaned_product = re.sub(r"\$\s*\d+(?:\.\d+)?", "", requirement, flags=re.IGNORECASE)
    cleaned_product = re.sub(r"\b\d[\d,]*\s*(units|unit|pcs|pieces|kg|tons?|sets?)\b", "", cleaned_product, flags=re.IGNORECASE)
    cleaned_product = re.sub(r"\b(compare|suppliers?|within|range|per)\b", "", cleaned_product, flags=re.IGNORECASE)
    cleaned_product = re.sub(r"\s+", " ", cleaned_product).strip(" ,.-")

    state["parsed"] = {
        "product": cleaned_product or requirement[:80] or "Sourcing requirement",
        "quantity": quantity,
        "quantityUnit": quantity_unit,
        "budgetPerUnit": budget_per_unit if budget_per_unit > 0 else None,
        "compareRequested": bool(re.search(r"\b(compare|comparison|vs|versus)\b", requirement, re.IGNORECASE)),
    }
    return state


def _rank_suppliers_node(state: AgentGraphState) -> AgentGraphState:
    suppliers = state.get("suppliers", [])
    requirement = (state.get("requirement", "") + " " + state.get("industry", "")).lower()

    def score(supplier: Dict[str, Any]) -> float:
        text = " ".join(
            [
                supplier.get("industry", ""),
                supplier.get("summary", ""),
                supplier.get("city", ""),
                " ".join(supplier.get("specialties", [])),
                " ".join(supplier.get("certifications", [])),
            ]
        ).lower()
        token_score = sum(1 for token in requirement.split() if token and token in text)
        rating_score = float(supplier.get("rating", 0)) * 2
        verified_bonus = 5 if supplier.get("verified") else 0
        return token_score + rating_score + verified_bonus

    ranked = sorted(suppliers, key=score, reverse=True)[:4]
    state["ranked_suppliers"] = ranked
    return state


def _reasoning_node(state: AgentGraphState) -> AgentGraphState:
    parsed = state.get("parsed", {})
    ranked = state.get("ranked_suppliers", [])

    quantity = int(parsed.get("quantity") or 0)
    budget_per_unit = float(parsed.get("budgetPerUnit") or 0)
    estimated_total = round(quantity * budget_per_unit, 2) if quantity and budget_per_unit else None

    risk = "Low"
    if budget_per_unit and budget_per_unit < 1:
        risk = "Medium"
    if not ranked:
        risk = "High"

    state["reasoning"] = {
        "estimatedTotal": estimated_total,
        "riskBand": risk,
        "nextActions": [
            "Request quote breakdown and lead-time commitment from top suppliers.",
            "Validate certifications and sample readiness before PO.",
            "Move approved supplier to RFQ and escrow-backed execution workflow.",
        ],
    }
    return state


def _format_response_node(state: AgentGraphState) -> AgentGraphState:
    parsed = state.get("parsed", {})
    ranked = state.get("ranked_suppliers", [])
    reasoning = state.get("reasoning", {})

    comparison = []
    for idx, supplier in enumerate(ranked, start=1):
        comparison.append(
            {
                "rank": idx,
                "supplierId": supplier.get("id"),
                "name": supplier.get("name"),
                "industry": supplier.get("industry"),
                "location": f"{supplier.get('city', '')}, {supplier.get('country', '')}".strip(", "),
                "rating": supplier.get("rating"),
                "verified": supplier.get("verified"),
                "leadTime": supplier.get("leadTime"),
                "certifications": supplier.get("certifications", [])[:3],
            }
        )

    state["response"] = {
        "summary": f"LangGraph agent processed '{parsed.get('product', 'requirement')}' and shortlisted {len(comparison)} suppliers.",
        "parsedBrief": parsed,
        "supplierComparison": comparison,
        "reasoning": reasoning,
        "workflow": [
            {"stage": "Parse Requirement", "status": "done"},
            {"stage": "Rank Suppliers", "status": "done"},
            {"stage": "Commercial Reasoning", "status": "done"},
            {"stage": "Execution Plan", "status": "done"},
        ],
    }
    return state


def build_trade_agent_graph():
    if not LANGGRAPH_AVAILABLE or StateGraph is None:
        return None

    graph = StateGraph(AgentGraphState)
    graph.add_node("parse_brief_step", _parse_brief_node)
    graph.add_node("rank_suppliers_step", _rank_suppliers_node)
    graph.add_node("reasoning_step", _reasoning_node)
    graph.add_node("format_response_step", _format_response_node)

    graph.add_edge(START, "parse_brief_step")
    graph.add_edge("parse_brief_step", "rank_suppliers_step")
    graph.add_edge("rank_suppliers_step", "reasoning_step")
    graph.add_edge("reasoning_step", "format_response_step")
    graph.add_edge("format_response_step", END)
    return graph.compile()


def run_trade_agent_graph(requirement: str, industry: str, budget: str, suppliers: List[Dict[str, Any]]) -> Dict[str, Any]:
    state: AgentGraphState = {
        "requirement": requirement,
        "industry": industry,
        "budget": budget,
        "suppliers": suppliers,
    }

    app = build_trade_agent_graph()
    if app is not None:
        result = app.invoke(state)
        response = result.get("response", {})
        response["runtime"] = {"langgraph": True}
        return response

    # Deterministic fallback if langgraph is unavailable in current runtime.
    state = _parse_brief_node(state)
    state = _rank_suppliers_node(state)
    state = _reasoning_node(state)
    state = _format_response_node(state)
    response = state.get("response", {})
    response["runtime"] = {"langgraph": False, "reason": "langgraph package not importable in this Python runtime"}
    return response
