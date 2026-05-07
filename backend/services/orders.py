"""Order domain services — milestone builders and stage machine."""
import datetime
from typing import List


TRADE_ORDER_FLOW = [
    ("Sample", "Sample", "Escrow Pending", "Sample request and qualification workflow is in progress."),
    ("PO", "PO", "Escrow Pending", "Purchase order is being finalized with approved commercial terms."),
    ("Escrow Payment", "Escrow Payment", "Funded in Escrow", "Escrow payment is funded and release conditions are being monitored."),
    ("Production", "Production", "Funded in Escrow", "Production is now underway against approved specifications."),
    ("Inspection", "Inspection", "Funded in Escrow", "Inspection and QC review are underway before shipment release."),
    ("Shipping", "Shipping", "Balance Pending", "Shipment booking is confirmed and cargo is moving to destination."),
    ("Customs", "Customs", "Balance Pending", "Shipment is under destination customs processing."),
    ("Delivery", "Delivery", "Balance Pending", "Shipment reached buyer destination and final delivery is underway."),
    ("Completion", "Completion", "Paid", "Order is commercially completed and documents are archived."),
    ("Reorder", "Reorder", "Paid", "Lane is ready for reorder planning based on completed performance."),
]


def normalize_order_stage(stage: str | None) -> str:
    mapping = {
        "Order Placed": "PO",
        "Deposit Paid": "Escrow Payment",
        "Quality Review": "Inspection",
        "Booked": "Shipping",
        "In Transit": "Shipping",
        "Customs Clearance": "Customs",
        "Delivered": "Delivery",
    }
    value = stage or "Sample"
    return mapping.get(value, value)


def build_order_milestones(stage: str = "Sample") -> List[dict]:
    canonical = [item[0] for item in TRADE_ORDER_FLOW]
    normalized_stage = normalize_order_stage(stage)
    stage_index = canonical.index(normalized_stage) if normalized_stage in canonical else 0
    return [
        {
            "label": label,
            "status": (
                "complete" if index < stage_index
                else "current" if index == stage_index
                else "upcoming"
            ),
        }
        for index, label in enumerate(canonical)
    ]


def advance_order_stage(order: dict, action: str, actor: str = "system") -> dict:
    stage_flow = TRADE_ORDER_FLOW
    current_stage = normalize_order_stage(order.get("stage") or order.get("status") or "Sample")
    stage_names = [item[0] for item in stage_flow]
    current_index = stage_names.index(current_stage) if current_stage in stage_names else 0

    order["stage"] = current_stage
    order["status"] = current_stage

    timestamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    if "history" not in order:
        order["history"] = []

    if action == "advance" and current_index < len(stage_flow) - 1:
        next_stage, next_status, payment_status, update_text = stage_flow[current_index + 1]
        order["stage"] = next_stage
        order["status"] = next_status
        order["paymentStatus"] = payment_status
        order["lastUpdate"] = update_text
        order["history"].append({"stage": next_stage, "actor": actor, "timestamp": timestamp, "note": update_text})
    elif action == "deliver":
        order["stage"] = "Delivery"
        order["status"] = "Delivery"
        order["paymentStatus"] = "Balance Pending"
        order["lastUpdate"] = "Buyer confirmed shipment receipt and delivery handoff."
        order["history"].append({"stage": "Delivery", "actor": actor, "timestamp": timestamp, "note": "Buyer confirmed shipment receipt and delivery handoff."})

    order["milestones"] = build_order_milestones(order["stage"])
    return order
