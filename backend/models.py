"""Pydantic request models for all API endpoints."""
from typing import Optional

from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: str
    country: Optional[str] = "United States"


class RegisterRequest(BaseModel):
    role: str
    fullName: str
    company: str
    email: EmailStr
    phone: str
    country: str
    industry: str
    notes: Optional[str] = ""
    password: str
    confirmPassword: str


class AIMatchRequest(BaseModel):
    requirement: str
    industry: Optional[str] = ""
    budget: Optional[str] = ""


class AITradeIntelRequest(BaseModel):
    requirement: str
    industry: Optional[str] = ""
    budget: Optional[str] = ""
    quantity: Optional[str] = ""
    quotePrice: Optional[str] = ""
    incoterm: Optional[str] = "FOB"
    originPort: Optional[str] = "Mumbai"
    destinationPort: Optional[str] = "New York"
    sourceLanguage: Optional[str] = "en"
    targetLanguage: Optional[str] = "hi"
    message: Optional[str] = ""


class NegotiationCreateRequest(BaseModel):
    supplierId: int
    buyer: str
    product: str
    quantity: str
    targetPrice: str
    notes: Optional[str] = ""
    ownerEmail: Optional[str] = ""


class NegotiationMessageRequest(BaseModel):
    sender: str
    message: str
    price: Optional[str] = ""
    leadTime: Optional[str] = ""


class NegotiationAcceptRequest(BaseModel):
    acceptedBy: str
    ownerEmail: Optional[str] = ""


class OrderUpdateRequest(BaseModel):
    action: str
    stage: Optional[str] = ""
    actor: Optional[str] = "system"
    actorEmail: Optional[str] = ""


class DocumentCreateRequest(BaseModel):
    orderId: int
    name: str
    docType: str
    uploadedBy: str
    status: Optional[str] = "Pending Review"


class DisputeCreateRequest(BaseModel):
    orderId: int
    raisedBy: str
    issueType: str
    summary: str
    amountAtRisk: Optional[str] = ""


class ReviewCreateRequest(BaseModel):
    orderId: int
    reviewer: str
    rating: int
    comment: Optional[str] = ""


class ProductCreateRequest(BaseModel):
    supplierId: int
    supplier: str
    name: str
    category: str
    price: str
    moq: str
    leadTime: str
    origin: Optional[str] = ""
    rating: Optional[float] = 4.7
    orders: Optional[int] = 0
    image: Optional[str] = ""
    description: Optional[str] = ""
    actorEmail: Optional[str] = ""


class ProductUpdateRequest(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    price: Optional[str] = None
    moq: Optional[str] = None
    leadTime: Optional[str] = None
    origin: Optional[str] = None
    rating: Optional[float] = None
    orders: Optional[int] = None
    image: Optional[str] = None
    description: Optional[str] = None
    actorEmail: Optional[str] = ""
