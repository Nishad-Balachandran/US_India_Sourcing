import datetime
import os
import re
from typing import List, Optional

from fastapi import FastAPI
from fastapi import Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from db import init_storage, load_state, save_state
from models import (
    AIMatchRequest,
    AITradeIntelRequest,
    DisputeCreateRequest,
    DocumentCreateRequest,
    LoginRequest,
    NegotiationAcceptRequest,
    NegotiationCreateRequest,
    NegotiationMessageRequest,
    OrderUpdateRequest,
    ProductCreateRequest,
    ProductUpdateRequest,
    RegisterRequest,
    ReviewCreateRequest,
)
from services.dashboards import build_client_dashboard, build_dashboard_csv, build_supplier_dashboard
from services.agent_graph import run_trade_agent_graph
from services.orders import TRADE_ORDER_FLOW, advance_order_stage, build_order_milestones, normalize_order_stage

app = FastAPI(title="IndiaConnect API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPPLIERS = [
    {
        "id": 1,
        "name": "Surat Textile Collective",
        "industry": "Textiles & Apparel",
        "city": "Surat, Gujarat",
        "country": "India",
        "rating": 4.9,
        "verified": True,
        "moq": "500 pcs",
        "leadTime": "18 days",
        "priceRange": "$6.20 - $12.80",
        "certifications": ["ISO 9001", "OEKO-TEX", "GOTS"],
        "specialties": ["Private label apparel", "Organic cotton", "Walmart compliance"],
        "summary": "High-volume garment exporter focused on US retail and DTC apparel programs.",
    },
    {
        "id": 2,
        "name": "Hyderabad Nutra Labs",
        "industry": "Pharmaceuticals",
        "city": "Hyderabad, Telangana",
        "country": "India",
        "rating": 4.8,
        "verified": True,
        "moq": "10,000 units",
        "leadTime": "24 days",
        "priceRange": "$0.42 - $2.15",
        "certifications": ["FDA", "WHO-GMP", "ISO 22000"],
        "specialties": ["Nutraceuticals", "Private label supplements", "US documentation"],
        "summary": "Specialized in FDA-aligned nutraceutical manufacturing with batch traceability.",
    },
    {
        "id": 3,
        "name": "Moradabad Artisan House",
        "industry": "Handicrafts & Decor",
        "city": "Moradabad, Uttar Pradesh",
        "country": "India",
        "rating": 4.7,
        "verified": True,
        "moq": "300 pcs",
        "leadTime": "21 days",
        "priceRange": "$8.00 - $38.00",
        "certifications": ["SEDEX", "Fair Trade"],
        "specialties": ["Metal decor", "Holiday collections", "Custom packaging"],
        "summary": "A curated network of artisan manufacturers for premium home decor collections.",
    },
    {
        "id": 4,
        "name": "Pune Precision Forge",
        "industry": "Auto Components",
        "city": "Pune, Maharashtra",
        "country": "India",
        "rating": 4.8,
        "verified": True,
        "moq": "1,000 units",
        "leadTime": "30 days",
        "priceRange": "$4.40 - $27.00",
        "certifications": ["IATF 16949", "ISO 14001"],
        "specialties": ["Forged components", "CNC machining", "PPAP support"],
        "summary": "Automotive supplier with engineering and QA workflows built for US component buyers.",
    },
    {
        "id": 5,
        "name": "Jaipur Gemcraft Studio",
        "industry": "Jewellery & Gems",
        "city": "Jaipur, Rajasthan",
        "country": "India",
        "rating": 4.6,
        "verified": True,
        "moq": "150 pcs",
        "leadTime": "16 days",
        "priceRange": "$18.00 - $120.00",
        "certifications": ["BIS Hallmark", "RJC"],
        "specialties": ["Sterling silver", "Semi-precious stones", "Boutique batches"],
        "summary": "Design-forward jewelry supplier for boutique brands and curated retail drops.",
    },
    {
        "id": 6,
        "name": "Kochi Spice Exports",
        "industry": "Agriculture & Food",
        "city": "Kochi, Kerala",
        "country": "India",
        "rating": 4.9,
        "verified": True,
        "moq": "2 MT",
        "leadTime": "12 days",
        "priceRange": "$1,200 - $4,900 / ton",
        "certifications": ["USDA Organic", "FSSAI", "HACCP"],
        "specialties": ["Spices", "Organic sourcing", "Private blend support"],
        "summary": "Bulk spice and food ingredient exporter with strong documentation for US imports.",
    },
    {
        "id": 7,
        "name": "Carolina Textile Works",
        "industry": "Textiles & Apparel",
        "city": "Charlotte, North Carolina",
        "country": "United States",
        "rating": 4.7,
        "verified": True,
        "moq": "400 pcs",
        "leadTime": "12 days",
        "priceRange": "$4.80 - $14.50",
        "certifications": ["WRAP", "ISO 9001"],
        "specialties": ["Small batch apparel", "Fast replenishment", "Domestic fulfillment"],
        "summary": "US-based contract apparel partner focused on short lead-time production and replenishment.",
    },
    {
        "id": 8,
        "name": "Midwest Precision Components",
        "industry": "Auto Components",
        "city": "Cleveland, Ohio",
        "country": "United States",
        "rating": 4.8,
        "verified": True,
        "moq": "800 units",
        "leadTime": "15 days",
        "priceRange": "$6.40 - $32.00",
        "certifications": ["IATF 16949", "ISO 14001"],
        "specialties": ["CNC precision parts", "Automotive assemblies", "Engineering support"],
        "summary": "Domestic US supplier for precision auto and industrial components with engineering collaboration.",
    },
    {
        "id": 9,
        "name": "Pacific Wellness Labs",
        "industry": "Pharmaceuticals",
        "city": "San Diego, California",
        "country": "United States",
        "rating": 4.8,
        "verified": True,
        "moq": "8,000 units",
        "leadTime": "14 days",
        "priceRange": "$0.65 - $2.45",
        "certifications": ["FDA Registered", "cGMP", "NSF"],
        "specialties": ["Supplements", "Capsules and gummies", "Private label"],
        "summary": "US nutraceutical manufacturer with FDA registration and scalable private-label programs.",
    },
]

PRODUCTS = [
    {
        "id": 1001,
        "supplierId": 1,
        "supplier": "Surat Textile Collective",
        "name": "Organic Cotton Crew T-Shirt",
        "category": "Textiles & Apparel",
        "price": "$6.80/unit",
        "moq": "5,000 units",
        "leadTime": "18 days",
        "origin": "India",
        "rating": 4.9,
        "orders": 312,
        "image": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80",
        "description": "Combed organic cotton with private-label packaging support for US retail programs.",
    },
    {
        "id": 1002,
        "supplierId": 1,
        "supplier": "Surat Textile Collective",
        "name": "French Terry Hoodie",
        "category": "Textiles & Apparel",
        "price": "$10.40/unit",
        "moq": "3,000 units",
        "leadTime": "21 days",
        "origin": "India",
        "rating": 4.8,
        "orders": 197,
        "image": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80",
        "description": "Heavyweight fleece hoodie with custom trims and woven labels.",
    },
    {
        "id": 1003,
        "supplierId": 2,
        "supplier": "Hyderabad Nutra Labs",
        "name": "Vitamin C Gummies 500mg",
        "category": "Pharmaceuticals",
        "price": "$0.22/unit",
        "moq": "25,000 units",
        "leadTime": "22 days",
        "origin": "India",
        "rating": 4.8,
        "orders": 284,
        "image": "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
        "description": "cGMP private-label nutraceutical gummy with COA and stability documentation.",
    },
    {
        "id": 1004,
        "supplierId": 3,
        "supplier": "Moradabad Artisan House",
        "name": "Handcrafted Brass Candle Holders",
        "category": "Handicrafts & Decor",
        "price": "$12.50/unit",
        "moq": "1,200 units",
        "leadTime": "20 days",
        "origin": "India",
        "rating": 4.7,
        "orders": 166,
        "image": "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=900&q=80",
        "description": "Holiday-ready decor assortment with custom gift-box packaging.",
    },
    {
        "id": 1005,
        "supplierId": 4,
        "supplier": "Pune Precision Forge",
        "name": "Forged Axle Bracket",
        "category": "Auto Components",
        "price": "$5.90/unit",
        "moq": "1,200 units",
        "leadTime": "16 days",
        "origin": "India",
        "rating": 4.8,
        "orders": 241,
        "image": "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=900&q=80",
        "description": "PPAP-ready forged bracket with CNC finishing and traceability docs.",
    },
    {
        "id": 1006,
        "supplierId": 6,
        "supplier": "Kochi Spice Exports",
        "name": "Organic Turmeric Powder",
        "category": "Agriculture & Food",
        "price": "$2,050/ton",
        "moq": "2 tons",
        "leadTime": "12 days",
        "origin": "India",
        "rating": 4.9,
        "orders": 338,
        "image": "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=900&q=80",
        "description": "USDA Organic turmeric with private blend and pouching options.",
    },
    {
        "id": 1007,
        "supplierId": 7,
        "supplier": "Carolina Textile Works",
        "name": "Performance Polo Shirt",
        "category": "Textiles & Apparel",
        "price": "$8.60/unit",
        "moq": "2,500 units",
        "leadTime": "12 days",
        "origin": "United States",
        "rating": 4.7,
        "orders": 129,
        "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=80",
        "description": "Domestic replenishment polo program for branded corporate apparel.",
    },
    {
        "id": 1008,
        "supplierId": 8,
        "supplier": "Midwest Precision Components",
        "name": "CNC Aluminum Housing",
        "category": "Auto Components",
        "price": "$14.20/unit",
        "moq": "900 units",
        "leadTime": "15 days",
        "origin": "United States",
        "rating": 4.8,
        "orders": 204,
        "image": "https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?auto=format&fit=crop&w=900&q=80",
        "description": "Precision-machined aluminum housing for automotive and industrial assemblies.",
    },
    {
        "id": 1009,
        "supplierId": 9,
        "supplier": "Pacific Wellness Labs",
        "name": "Ashwagandha Capsules 600mg",
        "category": "Pharmaceuticals",
        "price": "$0.74/unit",
        "moq": "20,000 units",
        "leadTime": "14 days",
        "origin": "United States",
        "rating": 4.8,
        "orders": 223,
        "image": "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80",
        "description": "cGMP capsule production with bottling, label, and fulfillment prep.",
    },
]


NEGOTIATIONS = [
    {
        "id": 1,
        "supplierId": 2,
        "supplier": "Hyderabad Nutra Labs",
        "buyer": "NutraLife USA",
        "product": "Private Label Gummies",
        "quantity": "25,000 units",
        "targetPrice": "$0.18/unit",
        "status": "Negotiating",
        "currentOffer": "$0.22/unit",
        "leadTime": "22 days",
        "messages": [
            {
                "sender": "Buyer",
                "message": "Need cGMP gummy manufacturing for 25k units. Can you meet $0.18 per unit?",
                "time": "2026-05-02 10:20",
            },
            {
                "sender": "Supplier",
                "message": "We can quote at $0.22 with full testing docs and 22-day lead time.",
                "time": "2026-05-02 14:05",
            },
        ],
    },
    {
        "id": 2,
        "supplierId": 8,
        "supplier": "Midwest Precision Components",
        "buyer": "Precision Parts Co.",
        "product": "Forged Axle Brackets",
        "quantity": "1,200 units",
        "targetPrice": "$5.20/unit",
        "status": "Pending",
        "currentOffer": "$5.90/unit",
        "leadTime": "16 days",
        "messages": [
            {
                "sender": "Buyer",
                "message": "Need axle brackets with PPAP docs. Looking for pricing around $5.20.",
                "time": "2026-05-03 09:10",
            }
        ],
    },
]

ORDERS = [
    {
        "id": 101,
        "negotiationId": 3,
        "supplier": "Surat Textile Collective",
        "buyer": "RetailMax Inc.",
        "product": "Organic Cotton Tees",
        "value": "$42,000",
        "status": "In Transit",
        "stage": "In Transit",
        "supplierCountry": "India",
        "buyerCountry": "United States",
        "incoterm": "FOB Mumbai",
        "paymentStatus": "Deposit Paid",
        "eta": "2026-05-18",
        "route": "Mumbai Port -> Savannah DC",
        "lastUpdate": "Container departed transshipment hub.",
        "milestones": build_order_milestones("In Transit"),
        "history": [
            {"stage": "Order Placed", "actor": "RetailMax USA", "timestamp": "2026-04-28 09:00 UTC", "note": "Order confirmed from accepted negotiation."},
            {"stage": "Deposit Paid", "actor": "RetailMax USA", "timestamp": "2026-04-29 11:30 UTC", "note": "Deposit released to supplier and production slot confirmed."},
            {"stage": "Production", "actor": "Surat Textile Collective", "timestamp": "2026-05-01 08:00 UTC", "note": "Production is now underway against approved specifications."},
            {"stage": "Quality Review", "actor": "Surat Textile Collective", "timestamp": "2026-05-03 14:00 UTC", "note": "Pre-shipment quality review is in progress."},
            {"stage": "Booked", "actor": "Surat Textile Collective", "timestamp": "2026-05-05 10:00 UTC", "note": "Cargo booking confirmed and shipment documents are being finalized."},
            {"stage": "In Transit", "actor": "system", "timestamp": "2026-05-05 18:00 UTC", "note": "Container departed transshipment hub."},
        ],
    }
]

VERIFICATION_RECORDS = [
    {
        "id": 1,
        "supplierId": 1,
        "supplier": "Surat Textile Collective",
        "tier": "Premium Verified",
        "status": "Approved",
        "lastAudit": "2026-04-22",
        "nextReview": "2026-10-22",
    },
    {
        "id": 2,
        "supplierId": 2,
        "supplier": "Hyderabad Nutra Labs",
        "tier": "Verified",
        "status": "Approved",
        "lastAudit": "2026-04-05",
        "nextReview": "2026-10-05",
    },
    {
        "id": 3,
        "supplierId": 8,
        "supplier": "Midwest Precision Components",
        "tier": "Verified",
        "status": "Approved",
        "lastAudit": "2026-03-14",
        "nextReview": "2026-09-14",
    },
]

DOCUMENTS = [
    {
        "id": 1,
        "orderId": 101,
        "name": "Commercial Invoice #INV-101",
        "docType": "Invoice",
        "uploadedBy": "Surat Textile Collective",
        "status": "Approved",
        "uploadedAt": "2026-05-04 12:20 UTC",
    },
    {
        "id": 2,
        "orderId": 101,
        "name": "Packing List #PK-101",
        "docType": "Packing List",
        "uploadedBy": "Surat Textile Collective",
        "status": "Approved",
        "uploadedAt": "2026-05-04 12:32 UTC",
    },
    {
        "id": 3,
        "orderId": 101,
        "name": "Bill of Lading Draft",
        "docType": "BL/AWB",
        "uploadedBy": "Surat Textile Collective",
        "status": "Pending Review",
        "uploadedAt": "2026-05-05 09:50 UTC",
    },
]

DISPUTES = []

REVIEWS = [
    {
        "id": 1,
        "orderId": 101,
        "reviewer": "RetailMax Inc.",
        "rating": 5,
        "comment": "Consistent quality and proactive communication.",
        "createdAt": "2026-05-06 18:10 UTC",
    }
]

USERS: List[dict] = []
ADMIN_ACTION_KEY = os.getenv("ADMIN_ACTION_KEY", "")
BACKFILL_STATUS = {
    "negotiationsUpdated": 0,
    "ordersUpdated": 0,
    "ranAtStartup": False,
}


def backfill_ownership() -> None:
    users_by_company = {
        (item.get("company") or "").strip().lower(): item.get("email", "")
        for item in USERS
        if item.get("company") and item.get("email")
    }

    negotiations_updated = 0
    for negotiation in NEGOTIATIONS:
        if negotiation.get("ownerEmail"):
            continue
        buyer_company = (negotiation.get("buyer") or "").strip().lower()
        inferred_email = users_by_company.get(buyer_company, "")
        if inferred_email:
            negotiation["ownerEmail"] = inferred_email
            negotiations_updated += 1

    orders_updated = 0
    negotiations_by_id = {item.get("id"): item for item in NEGOTIATIONS}
    for order in ORDERS:
        if order.get("ownerEmail"):
            continue
        linked_negotiation = negotiations_by_id.get(order.get("negotiationId"))
        inferred_email = (linked_negotiation or {}).get("ownerEmail", "")
        if inferred_email:
            order["ownerEmail"] = inferred_email
            orders_updated += 1

    if negotiations_updated:
        save_state("negotiations", NEGOTIATIONS)
    if orders_updated:
        save_state("orders", ORDERS)

    BACKFILL_STATUS["negotiationsUpdated"] = negotiations_updated
    BACKFILL_STATUS["ordersUpdated"] = orders_updated
    BACKFILL_STATUS["ranAtStartup"] = True

init_storage()
SUPPLIERS = load_state("suppliers", SUPPLIERS)
PRODUCTS = load_state("products", PRODUCTS)
NEGOTIATIONS = load_state("negotiations", NEGOTIATIONS)
ORDERS = load_state("orders", ORDERS)
USERS = load_state("users", USERS)
VERIFICATION_RECORDS = load_state("verification_records", VERIFICATION_RECORDS)
DOCUMENTS = load_state("documents", DOCUMENTS)
DISPUTES = load_state("disputes", DISPUTES)
REVIEWS = load_state("reviews", REVIEWS)
backfill_ownership()


def now_utc_label() -> str:
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")


def build_escrow_milestones(order: dict) -> list:
    stage = (order.get("stage") or order.get("status") or "Order Placed").lower()
    stages = [
        {
            "name": "Deposit funded",
            "amount": "30%",
            "state": "Released" if stage not in {"order placed"} else "Pending",
            "trigger": "Order confirmation",
        },
        {
            "name": "Production milestone",
            "amount": "40%",
            "state": "Released" if stage in {"quality review", "booked", "in transit", "customs clearance", "delivered"} else "Pending",
            "trigger": "Quality review pass",
        },
        {
            "name": "Delivery completion",
            "amount": "30%",
            "state": "Released" if stage == "delivered" else "Pending",
            "trigger": "Proof of delivery",
        },
    ]
    return stages


@app.get("/")
def root() -> dict:
    return {"message": "IndiaConnect API is running"}


@app.get("/api/admin/backfill-status")
def backfill_status() -> dict:
    return {
        "success": True,
        "status": BACKFILL_STATUS,
        "counts": {
            "users": len(USERS),
            "negotiations": len(NEGOTIATIONS),
            "orders": len(ORDERS),
            "ordersWithOwner": len([item for item in ORDERS if item.get("ownerEmail")]),
            "negotiationsWithOwner": len([item for item in NEGOTIATIONS if item.get("ownerEmail")]),
        },
    }


@app.post("/api/admin/backfill/run")
def run_backfill(x_admin_key: Optional[str] = Header(default=None, alias="X-Admin-Key")) -> dict:
    if not ADMIN_ACTION_KEY:
        return {"success": False, "message": "ADMIN_ACTION_KEY is not configured on the server."}
    if x_admin_key != ADMIN_ACTION_KEY:
        return {"success": False, "message": "Unauthorized admin action."}

    backfill_ownership()
    return {
        "success": True,
        "message": "Ownership backfill executed.",
        "status": BACKFILL_STATUS,
    }


@app.post("/api/auth/login")
def login(payload: LoginRequest) -> dict:
    name = payload.email.split("@")[0].replace(".", " ").title()
    existing_user = next((item for item in USERS if item.get("email") == payload.email), None)
    user = existing_user or {
        "name": name,
        "email": payload.email,
        "role": payload.role,
        "country": payload.country or "United States",
    }

    if not existing_user:
        USERS.append(user)
        save_state("users", USERS)

    return {
        "success": True,
        "user": user,
    }


@app.post("/api/auth/register")
def register(payload: RegisterRequest) -> dict:
    if payload.password != payload.confirmPassword:
        return {"success": False, "message": "Passwords do not match."}

    user = {
        "name": payload.fullName,
        "email": payload.email,
        "role": payload.role,
        "country": payload.country,
        "company": payload.company,
        "industry": payload.industry,
    }
    existing_index = next((index for index, item in enumerate(USERS) if item.get("email") == payload.email), None)
    if existing_index is None:
        USERS.append(user)
    else:
        USERS[existing_index] = user
    save_state("users", USERS)

    return {
        "success": True,
        "user": user,
    }


@app.get("/api/suppliers")
def list_suppliers(
    industry: Optional[str] = None,
    city: Optional[str] = None,
    certification: Optional[str] = None,
) -> dict:
    results: List[dict] = SUPPLIERS

    if industry:
        results = [supplier for supplier in results if industry.lower() in supplier["industry"].lower()]
    if city:
        results = [supplier for supplier in results if city.lower() in supplier["city"].lower()]
    if certification:
        results = [
            supplier
            for supplier in results
            if any(certification.lower() in item.lower() for item in supplier["certifications"])
        ]

    return {"suppliers": results, "count": len(results)}


@app.get("/api/products")
def list_products(
    search: Optional[str] = None,
    market: Optional[str] = None,
    category: Optional[str] = None,
    supplier_id: Optional[int] = None,
) -> dict:
    results: List[dict] = PRODUCTS

    if supplier_id is not None:
        results = [item for item in results if item.get("supplierId") == supplier_id]
    if market:
        results = [item for item in results if market.lower() in item.get("origin", "").lower()]
    if category:
        results = [item for item in results if category.lower() in item.get("category", "").lower()]
    if search:
        needle = search.lower()
        results = [
            item for item in results
            if needle in " ".join([
                item.get("name", ""),
                item.get("supplier", ""),
                item.get("category", ""),
                item.get("description", ""),
            ]).lower()
        ]

    return {"products": results, "count": len(results)}


@app.post("/api/products")
def create_product(payload: ProductCreateRequest) -> dict:
    if not payload.actorEmail:
        return {"success": False, "message": "actorEmail is required."}

    supplier = next((item for item in SUPPLIERS if item.get("id") == payload.supplierId), None)
    if not supplier:
        return {"success": False, "message": "Supplier not found."}

    next_id = max([item.get("id", 1000) for item in PRODUCTS], default=1000) + 1
    product = {
        "id": next_id,
        "supplierId": payload.supplierId,
        "supplier": payload.supplier or supplier.get("name", "Supplier"),
        "supplierEmail": payload.actorEmail,
        "name": payload.name,
        "category": payload.category,
        "price": payload.price,
        "moq": payload.moq,
        "leadTime": payload.leadTime,
        "origin": payload.origin or supplier.get("country", "India"),
        "rating": payload.rating or supplier.get("rating", 4.7),
        "orders": payload.orders or 0,
        "image": payload.image,
        "description": payload.description,
    }
    PRODUCTS.insert(0, product)
    save_state("products", PRODUCTS)
    return {"success": True, "product": product}


@app.put("/api/products/{product_id}")
def update_product(product_id: int, payload: ProductUpdateRequest) -> dict:
    product = next((item for item in PRODUCTS if item.get("id") == product_id), None)
    if not product:
        return {"success": False, "message": "Product not found."}
    if not payload.actorEmail:
        return {"success": False, "message": "actorEmail is required."}

    owner_email = product.get("supplierEmail", "")
    if owner_email and owner_email != payload.actorEmail:
        return {"success": False, "message": "Permission denied: actor is not product owner."}
    if not owner_email:
        product["supplierEmail"] = payload.actorEmail

    updates = payload.model_dump(exclude_none=True)
    updates.pop("actorEmail", None)
    product.update(updates)
    save_state("products", PRODUCTS)
    return {"success": True, "product": product}


@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, actorEmail: Optional[str] = None) -> dict:
    if not actorEmail:
        return {"success": False, "message": "actorEmail is required."}

    index = next((i for i, item in enumerate(PRODUCTS) if item.get("id") == product_id), None)
    if index is None:
        return {"success": False, "message": "Product not found."}

    product = PRODUCTS[index]
    owner_email = product.get("supplierEmail", "")
    if owner_email and owner_email != actorEmail:
        return {"success": False, "message": "Permission denied: actor is not product owner."}
    if not owner_email:
        product["supplierEmail"] = actorEmail

    PRODUCTS.pop(index)
    save_state("products", PRODUCTS)
    return {"success": True, "deletedId": product_id}


@app.get("/api/dashboard/client")
def client_dashboard() -> dict:
    return build_client_dashboard(SUPPLIERS, NEGOTIATIONS, ORDERS)


@app.get("/api/dashboard/supplier")
def supplier_dashboard() -> dict:
    return build_supplier_dashboard(SUPPLIERS, NEGOTIATIONS, ORDERS)


@app.get("/api/dashboard/client/export.csv")
def client_dashboard_export() -> Response:
    rows = build_client_dashboard(SUPPLIERS, NEGOTIATIONS, ORDERS)["funnel"]
    payload = build_dashboard_csv(rows, ["stage", "volume", "conversion", "notes"])
    return Response(
        content=payload,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=client-dashboard-funnel.csv"},
    )


@app.get("/api/dashboard/supplier/export.csv")
def supplier_dashboard_export() -> Response:
    rows = build_supplier_dashboard(SUPPLIERS, NEGOTIATIONS, ORDERS)["inquiries"]
    payload = build_dashboard_csv(rows, ["buyer", "requirement", "value", "status"])
    return Response(
        content=payload,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=supplier-dashboard-inquiries.csv"},
    )


@app.post("/api/ai/match")
def ai_match(payload: AIMatchRequest) -> dict:
    pool = SUPPLIERS
    if payload.industry:
        pool = [supplier for supplier in pool if payload.industry.lower() in supplier["industry"].lower()]

    if not pool:
        pool = SUPPLIERS[:3]

    requirement = payload.requirement.lower()

    def score_supplier(supplier: dict) -> int:
        score = 0
        haystack = " ".join(
            [supplier["industry"], supplier["summary"], supplier["city"], *supplier["specialties"], *supplier["certifications"]]
        ).lower()
        for token in requirement.split():
            if token in haystack:
                score += 1
        return score

    ranked = sorted(pool, key=score_supplier, reverse=True)[:3]

    quantity_match = re.search(r"(\d[\d,]*)\s*(units|unit|pcs|pieces|sets|kg|tons?|mt)", payload.requirement, re.IGNORECASE)
    budget_match = re.search(r"\$\s*(\d+(?:\.\d+)?)\s*(?:/\s*(?:unit|pcs|piece|set))?", payload.requirement, re.IGNORECASE)
    cleaned_requirement = re.sub(r"\$\s*\d+(?:\.\d+)?\s*(?:/\s*(?:unit|pcs|piece|set))?", "", payload.requirement, flags=re.IGNORECASE)
    cleaned_requirement = re.sub(r"\b(?:per|/)?\s*(?:unit|units|pcs|pieces|sets)\b", "", cleaned_requirement, flags=re.IGNORECASE)
    cleaned_requirement = re.sub(r"\b\d[\d,]*\s*(?:units|unit|pcs|pieces|sets|kg|tons?|mt)\b", "", cleaned_requirement, flags=re.IGNORECASE)
    cleaned_requirement = re.sub(r"\b(?:within\s+range\s+of|range\s+of|compare|comparison|suppliers?|vs|versus)\b", "", cleaned_requirement, flags=re.IGNORECASE)
    cleaned_requirement = re.sub(r"\s+", " ", cleaned_requirement).strip(" ,.-")
    cleaned_requirement = re.sub(r"\s+\d+$", "", cleaned_requirement)
    product_hint = cleaned_requirement[:80] or payload.requirement.split(",")[0].strip()[:80] or "Sourcing program"
    compare_requested = any(token in requirement for token in ["compare", "comparison", "vs", "versus"])

    quantity_value = 0
    quantity_unit = "units"
    if quantity_match:
        quantity_value = int(quantity_match.group(1).replace(",", ""))
        quantity_unit = quantity_match.group(2).lower()

    unit_budget = float(budget_match.group(1)) if budget_match else 0.0

    def parse_days(value: str) -> int:
        if not value:
            return 0
        found = re.search(r"(\d+)", value)
        return int(found.group(1)) if found else 0

    comparison_rows = []
    for supplier in ranked:
        lead_days = parse_days(str(supplier.get("leadTime", "")))
        certifications = supplier.get("certifications", [])[:3]
        estimated_total = round(unit_budget * quantity_value, 2) if unit_budget > 0 and quantity_value > 0 else None
        fit_score = score_supplier(supplier)
        comparison_rows.append(
            {
                "supplierId": supplier["id"],
                "supplier": supplier["name"],
                "location": f"{supplier.get('city', '')}, {supplier.get('country', '')}".strip(", "),
                "leadTime": supplier.get("leadTime", "TBD"),
                "leadDays": lead_days,
                "certifications": certifications,
                "fitScore": fit_score,
                "estimatedUnitPrice": f"${unit_budget:.2f}" if unit_budget > 0 else "Not specified",
                "estimatedTotal": f"${estimated_total:,.2f}" if estimated_total is not None else "N/A",
                "riskNote": "Verify certs and sample quality" if certifications else "Request compliance proof",
            }
        )

    comparison_rows = sorted(comparison_rows, key=lambda row: (row["fitScore"], -row["leadDays"]), reverse=True)
    recommendations = "\n".join(
        f"{index}. {supplier['name']} in {supplier['city']} | focus: {supplier['specialties'][0]} | certifications: {', '.join(supplier['certifications'][:2])}"
        for index, supplier in enumerate(ranked, start=1)
    )

    next_steps = [
        "Confirm order volume and target landed cost.",
        "Validate certifications and request latest audit documents.",
        "Launch RFQ and sample workflow before commercial negotiation.",
    ]

    if payload.budget or unit_budget > 0:
        budget_label = payload.budget or (f"${unit_budget:.2f}/unit" if unit_budget else "provided budget")
        next_steps.insert(1, f"Benchmark quoted pricing against the stated budget band {budget_label}.")

    if quantity_value:
        next_steps.insert(1, f"Validate capacity to deliver {quantity_value:,} {quantity_unit} within agreed timeline.")

    workflow = [
        {
            "stage": "Requirement Parsing",
            "status": "done",
            "details": f"Parsed product: {product_hint}; quantity: {quantity_value or 'TBD'} {quantity_unit}; budget: {f'${unit_budget:.2f}/unit' if unit_budget else 'TBD'}",
        },
        {
            "stage": "Supplier Comparison",
            "status": "done" if compare_requested else "recommended",
            "details": "Compared supplier fit, lead time, certifications, and commercial estimate.",
        },
        {
            "stage": "Commercial Validation",
            "status": "next",
            "details": "Request firm quote, tooling/sample cost, and payment terms for top 2 suppliers.",
        },
        {
            "stage": "RFQ Execution",
            "status": "next",
            "details": "Promote shortlist to RFQ draft and move into negotiation workflow.",
        },
    ]

    return {
        "summary": f"I shortlisted {len(ranked)} supplier matches for your request and prioritized those with the closest fit on category, capability, and documentation.",
        "recommendations": recommendations,
        "nextSteps": "Next steps: " + " ".join(next_steps),
        "supplierMatches": [
            {
                "id": supplier["id"],
                "name": supplier["name"],
                "country": supplier["country"],
                "industry": supplier["industry"],
            }
            for supplier in ranked
        ],
        "parsedBrief": {
            "product": product_hint,
            "quantity": quantity_value,
            "quantityUnit": quantity_unit,
            "budgetPerUnit": round(unit_budget, 2) if unit_budget > 0 else None,
            "compareRequested": compare_requested,
        },
        "supplierComparison": comparison_rows,
        "workflow": workflow,
        "rfqDraft": {
            "product": product_hint,
            "quantity": f"{quantity_value:,} {quantity_unit}" if quantity_value else "",
            "notes": payload.requirement,
            "industry": payload.industry,
            "targetPrice": payload.budget or (f"${unit_budget:.2f}/unit" if unit_budget else ""),
            "supplierIds": [supplier["id"] for supplier in ranked],
            "supplierNames": [supplier["name"] for supplier in ranked],
        },
    }


@app.post("/api/ai/agent-graph")
def ai_agent_graph(payload: AIMatchRequest) -> dict:
    pool = SUPPLIERS
    if payload.industry:
        pool = [supplier for supplier in pool if payload.industry.lower() in supplier["industry"].lower()]
    if not pool:
        pool = SUPPLIERS

    graph_output = run_trade_agent_graph(
        requirement=payload.requirement,
        industry=payload.industry or "",
        budget=payload.budget or "",
        suppliers=pool,
    )
    runtime = graph_output.get("runtime", {})
    return {
        "success": True,
        "engine": "langgraph" if runtime.get("langgraph") else "fallback-pipeline",
        **graph_output,
    }


@app.post("/api/ai/trade-intel")
def ai_trade_intel(payload: AITradeIntelRequest) -> dict:
    requirement = (payload.requirement or "").strip()
    industry = (payload.industry or "").strip()
    message = (payload.message or "").strip()

    def parse_number(value: str) -> float:
        try:
            cleaned = "".join(ch for ch in str(value or "") if ch.isdigit() or ch in {".", ","}).replace(",", "")
            return float(cleaned) if cleaned else 0.0
        except ValueError:
            return 0.0

    def parse_unit_price(text: str) -> float:
        return parse_number(text)

    quantity_value = parse_number(payload.quantity or "")
    quote_price_value = parse_unit_price(payload.quotePrice or payload.budget or "")

    products_pool = PRODUCTS
    if industry:
        products_pool = [item for item in products_pool if industry.lower() in item.get("category", "").lower()]
    if not products_pool:
        products_pool = PRODUCTS

    requirement_tokens = [token for token in requirement.lower().split() if token]

    def score_product(product: dict) -> int:
        haystack = " ".join([
            product.get("name", ""),
            product.get("description", ""),
            product.get("supplier", ""),
            product.get("category", ""),
        ]).lower()
        score = 0
        for token in requirement_tokens:
            if token in haystack:
                score += 2
        return score

    top_products = sorted(products_pool, key=score_product, reverse=True)[:5]

    supplier_ids = {item.get("supplierId") for item in top_products}
    supplier_candidates = [item for item in SUPPLIERS if item.get("id") in supplier_ids] or SUPPLIERS[:3]

    def score_supplier(supplier: dict) -> float:
        value = float(supplier.get("rating", 0)) * 10
        if supplier.get("verified"):
            value += 15
        if industry and industry.lower() in supplier.get("industry", "").lower():
            value += 8
        return value

    recommended_suppliers = sorted(supplier_candidates, key=score_supplier, reverse=True)[:3]

    category_products = [item for item in PRODUCTS if (not industry or industry.lower() in item.get("category", "").lower())]
    avg_unit_price = 0.0
    if category_products:
        priced = [parse_unit_price(item.get("price", "")) for item in category_products]
        priced = [value for value in priced if value > 0]
        if priced:
            avg_unit_price = sum(priced) / len(priced)

    if avg_unit_price <= 0:
        avg_unit_price = quote_price_value or 1.0

    if quote_price_value <= 0:
        quote_price_value = avg_unit_price

    unit_delta_pct = ((quote_price_value - avg_unit_price) / avg_unit_price) * 100 if avg_unit_price else 0.0
    quote_position = "below market" if unit_delta_pct < -5 else "above market" if unit_delta_pct > 5 else "within market"

    freight_cost = max(250.0, quote_price_value * max(quantity_value, 1) * 0.08)
    insurance_cost = quote_price_value * max(quantity_value, 1) * 0.01
    duty_rate_by_industry = {
        "pharmaceutical": 0.065,
        "textile": 0.12,
        "auto": 0.08,
        "agriculture": 0.05,
        "handicraft": 0.07,
    }
    duty_rate = 0.075
    for key, rate in duty_rate_by_industry.items():
        if key in industry.lower() or key in requirement.lower():
            duty_rate = rate
            break

    product_value = quote_price_value * max(quantity_value, 1)
    duty_cost = product_value * duty_rate
    landed_total = product_value + freight_cost + insurance_cost + duty_cost

    hs_map = {
        "textile": {"code": "6109.10", "description": "Cotton T-shirts, knitted or crocheted"},
        "pharma": {"code": "3004.90", "description": "Medicaments, mixed or unmixed"},
        "supplement": {"code": "2106.90", "description": "Food preparations not elsewhere specified"},
        "auto": {"code": "8708.99", "description": "Parts and accessories for motor vehicles"},
        "spice": {"code": "0910.30", "description": "Turmeric and other spices"},
        "handicraft": {"code": "8306.29", "description": "Statuettes and ornamental articles"},
    }
    hs_suggestion = {"code": "8479.89", "description": "Other machines and mechanical appliances", "confidence": 0.62}
    req_lower = requirement.lower()
    ind_lower = industry.lower()
    for key, value in hs_map.items():
        if key in req_lower or key in ind_lower:
            hs_suggestion = {"code": value["code"], "description": value["description"], "confidence": 0.84}
            break

    docs_required = [
        "Commercial Invoice",
        "Packing List",
        "Bill of Lading / Airway Bill",
        "Certificate of Origin",
    ]
    if "pharma" in ind_lower or "supplement" in req_lower:
        docs_required.extend(["COA (Certificate of Analysis)", "GMP Compliance Certificate"])
    if "textile" in ind_lower:
        docs_required.append("Fiber Composition Declaration")

    risk_score = 28
    if unit_delta_pct < -15:
        risk_score += 24
    if not recommended_suppliers or not all(item.get("verified") for item in recommended_suppliers):
        risk_score += 18
    if "urgent" in req_lower or "asap" in req_lower:
        risk_score += 10
    risk_score = max(0, min(100, risk_score))
    risk_band = "Low" if risk_score < 35 else "Medium" if risk_score < 65 else "High"

    translated = message
    if message:
        if payload.targetLanguage == "hi":
            translated = f"[Hindi] कृपया {message}"
        elif payload.targetLanguage == "es":
            translated = f"[Spanish] Por favor, {message}"
        elif payload.targetLanguage == "ta":
            translated = f"[Tamil] தயவுசெய்து {message}"
        else:
            translated = f"[{payload.targetLanguage}] {message}"

    recommended_counter = quote_price_value * 0.94
    fraud_flags = []
    if unit_delta_pct < -25:
        fraud_flags.append("Quoted unit price is significantly below market benchmark")
    if message and any(token in message.lower() for token in ["wire only", "outside platform", "urgent transfer"]):
        fraud_flags.append("Payment instruction pattern may bypass platform safeguards")
    if risk_score >= 65:
        fraud_flags.append("High aggregate risk score based on pricing and profile signals")

    return {
        "aiProductMatching": [
            {
                "productId": item.get("id"),
                "name": item.get("name"),
                "category": item.get("category"),
                "supplier": item.get("supplier"),
                "price": item.get("price"),
            }
            for item in top_products
        ],
        "supplierRecommendation": [
            {
                "supplierId": item.get("id"),
                "name": item.get("name"),
                "industry": item.get("industry"),
                "rating": item.get("rating"),
                "verified": item.get("verified"),
                "leadTime": item.get("leadTime"),
            }
            for item in recommended_suppliers
        ],
        "rfqAutoGeneration": {
            "title": requirement or "Generated RFQ",
            "industry": industry,
            "quantity": payload.quantity,
            "targetPrice": f"${recommended_counter:.2f}/unit" if recommended_counter > 0 else payload.budget,
            "supplierShortlist": [item.get("name") for item in recommended_suppliers],
            "requirements": [
                "Share latest compliance documents",
                "Confirm production lead time and QC process",
                "Provide commercial quote with incoterm breakdown",
            ],
        },
        "quoteAnalysis": {
            "submittedUnitPrice": round(quote_price_value, 2),
            "categoryBenchmarkUnitPrice": round(avg_unit_price, 2),
            "variancePercent": round(unit_delta_pct, 2),
            "position": quote_position,
            "insight": f"Current quote is {abs(round(unit_delta_pct, 1))}% {'below' if unit_delta_pct < 0 else 'above'} benchmark." if unit_delta_pct else "Quote is aligned with category benchmark.",
        },
        "landedCostEstimator": {
            "productValue": round(product_value, 2),
            "freight": round(freight_cost, 2),
            "insurance": round(insurance_cost, 2),
            "duty": round(duty_cost, 2),
            "totalLandedCost": round(landed_total, 2),
            "currency": payload.currency if hasattr(payload, "currency") else "USD",
            "route": f"{payload.originPort} -> {payload.destinationPort}",
            "incoterm": payload.incoterm,
        },
        "hsCodeSuggestion": hs_suggestion,
        "tradeDocumentAssistant": {
            "requiredDocuments": docs_required,
            "missingChecklist": ["Signed proforma invoice", "Packaging compliance declaration"],
            "advice": "Upload all export docs before freight booking to avoid customs delays.",
        },
        "riskScoring": {
            "score": risk_score,
            "band": risk_band,
            "drivers": [
                "Pricing variance",
                "Supplier verification depth",
                "Timeline pressure",
            ],
        },
        "chatTranslation": {
            "sourceLanguage": payload.sourceLanguage,
            "targetLanguage": payload.targetLanguage,
            "original": message,
            "translated": translated,
        },
        "negotiationAssistant": {
            "suggestedCounterPrice": f"${recommended_counter:.2f}/unit" if recommended_counter > 0 else "N/A",
            "suggestedTerms": [
                "30/40/30 milestone payment split via escrow",
                "Pre-shipment inspection before final release",
                "Delay penalty clause tied to agreed lead time",
            ],
            "suggestedMessage": "Thanks for the quote. We can proceed if you align closer to benchmark pricing and confirm QC + documentation timelines.",
        },
        "fraudDetection": {
            "riskLevel": "Elevated" if fraud_flags else "Normal",
            "flags": fraud_flags,
            "recommendation": "Keep all negotiations and payments on-platform and require verification docs before release.",
        },
    }


@app.get("/api/negotiations")
def list_negotiations(status: Optional[str] = None) -> dict:
    results: List[dict] = NEGOTIATIONS
    if status:
        results = [item for item in results if status.lower() in item["status"].lower()]
    return {"negotiations": results, "count": len(results)}


@app.post("/api/negotiations")
def create_negotiation(payload: NegotiationCreateRequest) -> dict:
    supplier = next((item for item in SUPPLIERS if item["id"] == payload.supplierId), None)
    if not supplier:
        return {"success": False, "message": "Supplier not found."}

    next_id = max([item["id"] for item in NEGOTIATIONS], default=0) + 1
    negotiation = {
        "id": next_id,
        "supplierId": supplier["id"],
        "supplier": supplier["name"],
        "buyer": payload.buyer,
        "ownerEmail": payload.ownerEmail or "",
        "product": payload.product,
        "quantity": payload.quantity,
        "targetPrice": payload.targetPrice,
        "status": "Pending",
        "currentOffer": payload.targetPrice,
        "leadTime": supplier.get("leadTime", "TBD"),
        "messages": [
            {
                "sender": "Buyer",
                "message": payload.notes or f"Requesting quote for {payload.product}.",
                "time": "2026-05-05 10:00",
            }
        ],
    }
    NEGOTIATIONS.insert(0, negotiation)
    save_state("negotiations", NEGOTIATIONS)
    return {"success": True, "negotiation": negotiation}


@app.post("/api/negotiations/{negotiation_id}/message")
def add_negotiation_message(negotiation_id: int, payload: NegotiationMessageRequest) -> dict:
    negotiation = next((item for item in NEGOTIATIONS if item["id"] == negotiation_id), None)
    if not negotiation:
        return {"success": False, "message": "Negotiation not found."}

    negotiation["messages"].append(
        {
            "sender": payload.sender,
            "message": payload.message,
            "time": "2026-05-05 10:05",
        }
    )
    if payload.price:
        negotiation["currentOffer"] = payload.price
    if payload.leadTime:
        negotiation["leadTime"] = payload.leadTime
    if negotiation["status"] != "Accepted":
        negotiation["status"] = "Negotiating"

    save_state("negotiations", NEGOTIATIONS)
    return {"success": True, "negotiation": negotiation}


@app.post("/api/negotiations/{negotiation_id}/accept")
def accept_negotiation(negotiation_id: int, payload: NegotiationAcceptRequest) -> dict:
    negotiation = next((item for item in NEGOTIATIONS if item["id"] == negotiation_id), None)
    if not negotiation:
        return {"success": False, "message": "Negotiation not found."}

    negotiation["status"] = "Accepted"
    supplier = next((item for item in SUPPLIERS if item["id"] == negotiation["supplierId"]), None)
    order_id = max([item["id"] for item in ORDERS], default=100) + 1
    order = {
        "id": order_id,
        "negotiationId": negotiation["id"],
        "supplier": negotiation["supplier"],
        "buyer": negotiation["buyer"],
        "ownerEmail": negotiation.get("ownerEmail", ""),
        "product": negotiation["product"],
        "value": negotiation["currentOffer"],
        "status": "Sample",
        "stage": "Sample",
        "acceptedBy": payload.acceptedBy,
        "supplierCountry": supplier.get("country", "India") if supplier else "India",
        "buyerCountry": "United States",
        "incoterm": "FOB Origin",
        "paymentStatus": "Escrow Pending",
        "eta": "2026-06-01",
        "route": f"{supplier.get('city', 'Origin')} -> Buyer DC" if supplier else "Origin -> Buyer DC",
        "lastUpdate": "Accepted negotiation moved into sample qualification before PO release.",
        "milestones": build_order_milestones("Sample"),
        "history": [
            {
                "stage": "Sample",
                "actor": payload.acceptedBy,
                "timestamp": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                "note": "Accepted negotiation moved into sample qualification workflow.",
            }
        ],
    }
    ORDERS.insert(0, order)
    save_state("negotiations", NEGOTIATIONS)
    save_state("orders", ORDERS)
    return {"success": True, "order": order, "negotiation": negotiation}


@app.get("/api/orders")
def list_orders() -> dict:
    return {"orders": ORDERS, "count": len(ORDERS)}


@app.post("/api/orders/{order_id}/update")
def update_order(order_id: int, payload: OrderUpdateRequest) -> dict:
    order = next((item for item in ORDERS if item["id"] == order_id), None)
    if not order:
        return {"success": False, "message": "Order not found."}

    if payload.action not in {"advance", "deliver", "set_stage", "reorder"}:
        return {"success": False, "message": "Unsupported action."}

    actor_email = payload.actorEmail or ""
    if not actor_email:
        return {"success": False, "message": "actorEmail is required for order updates."}

    owner_email = order.get("ownerEmail", "")
    if not owner_email and order.get("negotiationId"):
        negotiation = next((item for item in NEGOTIATIONS if item.get("id") == order.get("negotiationId")), None)
        owner_email = (negotiation or {}).get("ownerEmail", "")
        if owner_email:
            order["ownerEmail"] = owner_email

    if not owner_email:
        return {"success": False, "message": "Order ownership is not initialized. Re-create order from an owned negotiation."}

    if owner_email != actor_email:
        return {"success": False, "message": "Permission denied: actor is not the order owner."}

    if payload.action in {"advance", "deliver"}:
        updated = advance_order_stage(order, payload.action, actor=payload.actor or "system")
        save_state("orders", ORDERS)
        return {"success": True, "order": updated}

    if payload.action == "set_stage":
        stage_names = [item[0] for item in TRADE_ORDER_FLOW]
        requested_stage = normalize_order_stage(payload.stage or "")
        if requested_stage not in stage_names:
            return {"success": False, "message": "Invalid lifecycle stage."}

        stage_row = next((item for item in TRADE_ORDER_FLOW if item[0] == requested_stage), None)
        if not stage_row:
            return {"success": False, "message": "Stage configuration not found."}

        _, next_status, payment_status, update_text = stage_row
        timestamp = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
        order["stage"] = requested_stage
        order["status"] = next_status
        order["paymentStatus"] = payment_status
        order["lastUpdate"] = update_text
        if "history" not in order:
            order["history"] = []
        order["history"].append(
            {
                "stage": requested_stage,
                "actor": payload.actor or "system",
                "timestamp": timestamp,
                "note": f"Lifecycle stage updated to {requested_stage}.",
            }
        )
        order["milestones"] = build_order_milestones(requested_stage)
        save_state("orders", ORDERS)
        return {"success": True, "order": order}

    # action == "reorder"
    next_negotiation_id = max([item["id"] for item in NEGOTIATIONS], default=0) + 1
    supplier = next((item for item in SUPPLIERS if item["name"] == order.get("supplier")), None)
    negotiation = {
        "id": next_negotiation_id,
        "supplierId": supplier.get("id") if supplier else 0,
        "supplier": order.get("supplier", "Supplier"),
        "buyer": order.get("buyer", "Buyer"),
        "ownerEmail": order.get("ownerEmail", ""),
        "product": order.get("product", "Reorder item"),
        "quantity": "TBD",
        "targetPrice": order.get("value", ""),
        "status": "Pending",
        "currentOffer": order.get("value", ""),
        "leadTime": supplier.get("leadTime", "TBD") if supplier else "TBD",
        "messages": [
            {
                "sender": payload.actor or "Buyer",
                "message": f"Reorder initiated from completed lane #{order_id}. Please confirm updated pricing and lead time.",
                "time": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
            }
        ],
    }
    NEGOTIATIONS.insert(0, negotiation)
    save_state("negotiations", NEGOTIATIONS)
    return {"success": True, "negotiation": negotiation, "message": "Reorder negotiation created."}


@app.get("/api/verification-records")
def list_verification_records(supplier_id: Optional[int] = None) -> dict:
    records = VERIFICATION_RECORDS
    if supplier_id is not None:
        records = [item for item in records if item.get("supplierId") == supplier_id]
    return {"records": records, "count": len(records)}


@app.get("/api/documents")
def list_documents(order_id: Optional[int] = None) -> dict:
    records = DOCUMENTS
    if order_id is not None:
        records = [item for item in records if item.get("orderId") == order_id]
    return {"documents": records, "count": len(records)}


@app.post("/api/documents")
def create_document(payload: DocumentCreateRequest) -> dict:
    next_id = max([item.get("id", 0) for item in DOCUMENTS], default=0) + 1
    document = {
        "id": next_id,
        "orderId": payload.orderId,
        "name": payload.name,
        "docType": payload.docType,
        "uploadedBy": payload.uploadedBy,
        "status": payload.status or "Pending Review",
        "uploadedAt": now_utc_label(),
    }
    DOCUMENTS.insert(0, document)
    save_state("documents", DOCUMENTS)
    return {"success": True, "document": document}


@app.get("/api/escrow-milestones")
def list_escrow_milestones(order_id: Optional[int] = None) -> dict:
    if order_id is None:
        return {"milestones": [], "count": 0}

    order = next((item for item in ORDERS if item.get("id") == order_id), None)
    if not order:
        return {"milestones": [], "count": 0}

    milestones = build_escrow_milestones(order)
    return {"milestones": milestones, "count": len(milestones), "orderId": order_id}


@app.get("/api/disputes")
def list_disputes(order_id: Optional[int] = None) -> dict:
    records = DISPUTES
    if order_id is not None:
        records = [item for item in records if item.get("orderId") == order_id]
    return {"disputes": records, "count": len(records)}


@app.post("/api/disputes")
def create_dispute(payload: DisputeCreateRequest) -> dict:
    next_id = max([item.get("id", 0) for item in DISPUTES], default=0) + 1
    dispute = {
        "id": next_id,
        "orderId": payload.orderId,
        "raisedBy": payload.raisedBy,
        "issueType": payload.issueType,
        "summary": payload.summary,
        "amountAtRisk": payload.amountAtRisk,
        "status": "Open",
        "createdAt": now_utc_label(),
    }
    DISPUTES.insert(0, dispute)
    save_state("disputes", DISPUTES)
    return {"success": True, "dispute": dispute}


@app.get("/api/reviews")
def list_reviews(order_id: Optional[int] = None) -> dict:
    records = REVIEWS
    if order_id is not None:
        records = [item for item in records if item.get("orderId") == order_id]
    return {"reviews": records, "count": len(records)}


@app.post("/api/reviews")
def create_review(payload: ReviewCreateRequest) -> dict:
    rating = max(1, min(5, payload.rating))
    next_id = max([item.get("id", 0) for item in REVIEWS], default=0) + 1
    review = {
        "id": next_id,
        "orderId": payload.orderId,
        "reviewer": payload.reviewer,
        "rating": rating,
        "comment": payload.comment,
        "createdAt": now_utc_label(),
    }
    REVIEWS.insert(0, review)
    save_state("reviews", REVIEWS)
    return {"success": True, "review": review}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
