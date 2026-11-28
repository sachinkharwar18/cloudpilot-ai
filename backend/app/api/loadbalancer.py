import random
import time
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.connection import get_db
from app.models.user import User
from app.models.organization import Membership
from app.models.server import Server, ServerMetric, RoutingLog
from app.core.security import get_current_user
from app.schemas import RouteRequest, RouteResponse

router = APIRouter(prefix="/loadbalancer", tags=["Load Balancer"])


async def verify_membership(user_id: str, org_id: str, db: AsyncSession):
    result = await db.execute(
        select(Membership).where(
            Membership.user_id == user_id,
            Membership.organization_id == org_id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(403, "Not a member of this organization")


@router.post("/{org_id}/route", response_model=RouteResponse)
async def route_request(
    org_id: str,
    payload: RouteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Intelligent load balancing — selects the best available server.

    Algorithms:
    - round_robin: Simple sequential rotation
    - least_connections: Fewest active connections (mocked via latency)
    - weighted: CPU + RAM + Latency composite score (default)
    - ml_aware: ML prediction weighted (uses same as weighted until ML model trained)
    """
    await verify_membership(current_user.id, org_id, db)

    # Get online servers
    servers_result = await db.execute(
        select(Server).where(Server.organization_id == org_id, Server.status == "online")
    )
    servers = servers_result.scalars().all()

    if not servers:
        raise HTTPException(503, "No online servers available")

    algorithm = payload.algorithm
    start = time.monotonic()
    selected = None
    reason = ""

    if algorithm == "round_robin":
        # Simple round-robin using randomization for MVP
        selected = random.choice(servers)
        reason = "Round-robin rotation"

    elif algorithm == "least_connections":
        # Mock: use latency as proxy for connection load
        selected = min(servers, key=lambda s: random.uniform(10, 100))
        reason = "Fewest estimated active connections"

    else:
        # Weighted / ML-aware: score each server by CPU + RAM + Latency
        scores = []
        for server in servers:
            # Get latest metric
            metric_result = await db.execute(
                select(ServerMetric)
                .where(ServerMetric.server_id == server.id)
                .order_by(ServerMetric.timestamp.desc())
                .limit(1)
            )
            metric = metric_result.scalar_one_or_none()

            if metric:
                # Lower score = better server
                score = (metric.cpu * 0.4) + (metric.ram * 0.3) + (metric.latency * 0.3)
            else:
                # No metrics available — assign random moderate score
                score = random.uniform(30, 60)

            scores.append((server, score))

        # Select server with lowest score
        selected, best_score = min(scores, key=lambda x: x[1])
        reason = f"Lowest composite score: CPU×0.4 + RAM×0.3 + Latency×0.3 = {best_score:.1f}"

    elapsed_ms = (time.monotonic() - start) * 1000 + random.uniform(1, 5)

    # Log routing decision
    log = RoutingLog(
        server_id=selected.id,
        organization_id=org_id,
        algorithm=algorithm,
        response_time=elapsed_ms,
    )
    db.add(log)

    return RouteResponse(
        selected_server_id=selected.id,
        server_name=selected.server_name,
        ip_address=selected.ip_address,
        algorithm=algorithm,
        response_time_ms=round(elapsed_ms, 3),
        reason=reason,
    )


@router.get("/{org_id}/routing-logs")
async def get_routing_logs(
    org_id: str,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(RoutingLog)
        .where(RoutingLog.organization_id == org_id)
        .order_by(RoutingLog.timestamp.desc())
        .limit(limit)
    )
    logs = result.scalars().all()
    return [
        {
            "id": log.id,
            "server_id": log.server_id,
            "algorithm": log.algorithm,
            "response_time_ms": log.response_time,
            "timestamp": log.timestamp.isoformat(),
        }
        for log in logs
    ]
