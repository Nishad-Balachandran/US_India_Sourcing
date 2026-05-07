"""Dashboard builder services — client, supplier, and CSV export."""
import csv
import io
from typing import List


def build_dashboard_csv(rows: List[dict], fieldnames: List[str]) -> str:
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    for row in rows:
        writer.writerow({key: row.get(key, "") for key in fieldnames})
    return output.getvalue()


def build_client_dashboard(suppliers: list, negotiations: list, orders: list) -> dict:
    active_negotiations = [item for item in negotiations if item["status"] != "Accepted"]
    orders_in_flight = [item for item in orders if item["status"] not in {"Delivered", "Fulfilled"}]
    us_suppliers = len([item for item in suppliers if item.get("country") == "United States"])
    india_suppliers = len([item for item in suppliers if item.get("country") == "India"])

    return {
        "kpis": [
            {"label": "AI Shortlists", "value": str(max(len(active_negotiations) + 4, 6)), "delta": "Briefs converted to sourcing lanes"},
            {"label": "Active RFQs", "value": str(len(negotiations)), "delta": f"{len(active_negotiations)} currently in commercial review"},
            {"label": "Orders In Fulfillment", "value": str(len(orders_in_flight)), "delta": "Production, transit, and delivery milestones"},
            {"label": "Projected Savings", "value": "$184K", "delta": "Compared with prior sourcing cycle"},
        ],
        "workflow": [
            {"title": "1. Priya AI", "count": max(len(active_negotiations) + 4, 6), "detail": "Buyer briefs translated into shortlist logic"},
            {"title": "2. RFQ Issued", "count": len(negotiations), "detail": "Commercial requests sent to suppliers"},
            {"title": "3. Negotiation", "count": len(active_negotiations), "detail": "Price, lead time, and terms under review"},
            {"title": "4. Order Placement", "count": len(orders), "detail": "Accepted quotes converted to executable orders"},
            {"title": "5. Fulfillment", "count": len(orders_in_flight), "detail": "Control tower monitoring shipment milestones"},
            {"title": "6. Reporting", "count": 4, "detail": "Savings, cycle time, risk, and supplier mix"},
        ],
        "funnel": [
            {"stage": "Priya recommendations", "volume": max(len(active_negotiations) + 4, 6), "conversion": "100%", "notes": f"{us_suppliers} US / {india_suppliers} India suppliers in active sourcing pool"},
            {"stage": "RFQs launched", "volume": len(negotiations), "conversion": "74%", "notes": "Structured commercial requests with quantity, target price, and specs"},
            {"stage": "Negotiations live", "volume": len(active_negotiations), "conversion": "51%", "notes": "Counter-offers open on pricing and lead time"},
            {"stage": "Orders confirmed", "volume": len(orders), "conversion": "33%", "notes": "Accepted negotiations converted to operational orders"},
        ],
        "analytics": [
            {"label": "Average RFQ cycle", "value": "4.6 days", "detail": "From AI brief to first compliant quote"},
            {"label": "On-time milestone rate", "value": "96%", "detail": "Across booked, transit, and delivery events"},
            {"label": "US vs India mix", "value": f"{us_suppliers}:{india_suppliers}", "detail": "Current supplier coverage by sourcing market"},
            {"label": "Risk watchlist", "value": "2 lanes", "detail": "One pending QA review, one customs-sensitive lane"},
        ],
        "chartSeries": {
            "funnel": [
                {"label": "Priya", "value": max(len(active_negotiations) + 4, 6)},
                {"label": "RFQ", "value": len(negotiations)},
                {"label": "Negotiate", "value": len(active_negotiations)},
                {"label": "Order", "value": len(orders)},
            ],
            "marketMix": [
                {"label": "US", "value": us_suppliers},
                {"label": "India", "value": india_suppliers},
            ],
        },
        "shipments": [
            {
                "orderId": item["id"],
                "supplier": item["supplier"],
                "product": item["product"],
                "status": item["status"],
                "eta": item.get("eta", "TBD"),
                "route": item.get("route", "Origin -> Buyer DC"),
                "paymentStatus": item.get("paymentStatus", "Deposit Pending"),
            }
            for item in orders[:3]
        ],
        "orders": orders[:5],
    }


def build_supplier_dashboard(suppliers: list, negotiations: list, orders: list) -> dict:
    active_negotiations = [item for item in negotiations if item["status"] != "Accepted"]
    supplier_orders = [item for item in orders if item["status"] != "Delivered"]
    acknowledged_orders = [
        item for item in orders
        if item.get("stage") in {"Production", "Quality Review", "Booked", "In Transit", "Customs Clearance"}
    ]

    return {
        "kpis": [
            {"label": "Buyer Leads", "value": str(len(negotiations) + 12), "delta": "+6 this month"},
            {"label": "Quote Requests", "value": str(len(active_negotiations)), "delta": "Needs response and commercial updates"},
            {"label": "Orders To Execute", "value": str(len(supplier_orders)), "delta": "Supplier-side milestone acknowledgements"},
            {"label": "Acknowledged Lanes", "value": str(len(acknowledged_orders)), "delta": "Production and shipping milestones updated"},
        ],
        "inquiries": [
            {
                "buyer": item["buyer"],
                "requirement": item["product"],
                "value": item.get("currentOffer") or item.get("targetPrice") or "TBD",
                "status": item["status"],
            }
            for item in negotiations[:5]
        ],
        "orders": orders[:5],
        "analytics": [
            {"label": "Quote turnaround", "value": "18 hrs", "detail": "Median time to first supplier response"},
            {"label": "Order ack rate", "value": f"{len(acknowledged_orders)}/{max(len(orders), 1)}", "detail": "Orders advanced by supplier execution team"},
            {"label": "On-time bookings", "value": "92%", "detail": "Shipments booked within agreed export window"},
            {"label": "Compliance readiness", "value": "96%", "detail": "Required docs and milestone evidence on file"},
        ],
        "chartSeries": {
            "quoteStages": [
                {"label": "RFQ", "value": len(negotiations)},
                {"label": "Negotiating", "value": len(active_negotiations)},
                {"label": "Accepted", "value": len([item for item in negotiations if item["status"] == "Accepted"])},
            ],
            "executionStages": [
                {"label": "Open", "value": len(supplier_orders)},
                {"label": "Acknowledged", "value": len(acknowledged_orders)},
                {"label": "Delivered", "value": len([item for item in orders if item["status"] == "Delivered"])},
            ],
        },
    }
