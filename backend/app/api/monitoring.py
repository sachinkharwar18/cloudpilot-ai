import random
import math
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.database.connection import get_db
from app.models.user import User
from app.models.organization import Membership
from app.models.server import Server, ServerMetric, Alert
from app.core.security import get_current_user
from app.schemas import MetricCreate, MetricOut, AlertOut

router = APIRouter(prefix="/monitoring", tags=["Monitoring"])


async def verify_membership(user_id: str, org_id: str, db: AsyncSession):
    result = await db.execute(
        select(Membership).where(
            Membership.user_id == user_id,
            Membership.organization_id == org_id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(403, "Not a member of this organization")


@router.post("/metrics", response_model=MetricOut, status_code=201)
async def ingest_metric(
    payload: MetricCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Ingest a real metric from an actual server agent."""
    metric = ServerMetric(**payload.model_dump())
    db.add(metric)

    # Auto-generate alert if CPU > 85%
    if payload.cpu > 85:
        alert = Alert(
            organization_id="unknown",  # will be resolved from server lookup
            server_id=payload.server_id,
            alert_type="high_cpu",
            severity="critical",
            message=f"CPU usage at {payload.cpu:.1f}% on server {payload.server_id}",
        )
        db.add(alert)

    return metric


@router.get("/{org_id}/metrics/live", tags=["Monitoring"])
async def get_live_metrics(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Generate realistic mock metrics for all servers in org (for demo/MVP)."""
    await verify_membership(current_user.id, org_id, db)

    result = await db.execute(
        select(Server).where(Server.organization_id == org_id, Server.status == "online")
    )
    servers = result.scalars().all()

    t = datetime.now(timezone.utc).timestamp()
    live_data = []
    for i, server in enumerate(servers):
        # Sinusoidal mock data with some randomness
        base_cpu = 30 + 20 * math.sin(t / 60 + i * 1.2) + random.uniform(-5, 5)
        base_ram = 45 + 15 * math.sin(t / 90 + i * 0.8) + random.uniform(-3, 3)
        latency = 20 + 10 * math.sin(t / 45 + i) + random.uniform(-2, 8)
        rpm = 150 + 80 * math.sin(t / 120 + i * 1.5) + random.uniform(-20, 20)

        live_data.append({
            "server_id": server.id,
            "server_name": server.server_name,
            "ip_address": server.ip_address,
            "status": server.status,
            "cpu": round(max(5, min(99, base_cpu)), 2),
            "ram": round(max(10, min(95, base_ram)), 2),
            "latency_ms": round(max(5, latency), 2),
            "requests_per_min": round(max(0, rpm), 1),
            "timestamp": datetime.now(timezone.utc).isoformat(),
        })

    return {"org_id": org_id, "servers": live_data, "count": len(live_data)}


@router.get("/{org_id}/metrics/{server_id}", response_model=list[MetricOut])
async def get_server_metrics(
    org_id: str,
    server_id: str,
    limit: int = 30,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(ServerMetric)
        .where(ServerMetric.server_id == server_id)
        .order_by(desc(ServerMetric.timestamp))
        .limit(limit)
    )
    return result.scalars().all()


@router.get("/{org_id}/alerts", response_model=list[AlertOut])
async def get_alerts(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(Alert)
        .where(Alert.organization_id == org_id)
        .order_by(desc(Alert.timestamp))
        .limit(50)
    )
    return result.scalars().all()
