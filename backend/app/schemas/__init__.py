from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional


# ── Auth Schemas ──────────────────────────────────────────────
class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6)
    organization_name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Organization Schemas ──────────────────────────────────────
class OrgCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)


class OrgOut(BaseModel):
    id: str
    name: str
    owner_id: str
    created_at: datetime

    class Config:
        from_attributes = True


class MembershipOut(BaseModel):
    id: str
    user_id: str
    organization_id: str
    role: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Server Schemas ────────────────────────────────────────────
class ServerCreate(BaseModel):
    server_name: str = Field(..., min_length=2, max_length=120)
    ip_address: str
    region: str = "ap-south-1"
    instance_type: str = "t3.micro"


class ServerOut(BaseModel):
    id: str
    organization_id: str
    server_name: str
    ip_address: str
    region: str
    instance_type: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# ── Metrics Schemas ───────────────────────────────────────────
class MetricCreate(BaseModel):
    server_id: str
    cpu: float = Field(..., ge=0, le=100)
    ram: float = Field(..., ge=0, le=100)
    latency: float = Field(..., ge=0)
    requests_per_min: float = Field(0.0, ge=0)


class MetricOut(BaseModel):
    id: str
    server_id: str
    cpu: float
    ram: float
    latency: float
    requests_per_min: float
    timestamp: datetime

    class Config:
        from_attributes = True


# ── Load Balancer Schemas ─────────────────────────────────────
class RouteRequest(BaseModel):
    algorithm: str = "weighted"


class RouteResponse(BaseModel):
    selected_server_id: str
    server_name: str
    ip_address: str
    algorithm: str
    response_time_ms: float
    reason: str


# ── Alert Schemas ─────────────────────────────────────────────
class AlertOut(BaseModel):
    id: str
    organization_id: str
    server_id: Optional[str]
    alert_type: str
    severity: str
    message: str
    is_read: bool
    timestamp: datetime

    class Config:
        from_attributes = True


# ── Prediction Schemas ────────────────────────────────────────
class PredictionOut(BaseModel):
    id: str
    organization_id: str
    predicted_cpu: float
    predicted_requests: float
    confidence: float
    timestamp: datetime

    class Config:
        from_attributes = True
