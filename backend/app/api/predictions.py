import math
import random
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.connection import get_db
from app.models.user import User
from app.models.organization import Membership
from app.models.server import Prediction
from app.core.security import get_current_user
from app.schemas import PredictionOut

router = APIRouter(prefix="/predictions", tags=["ML Predictions"])


async def verify_membership(user_id: str, org_id: str, db: AsyncSession):
    result = await db.execute(
        select(Membership).where(
            Membership.user_id == user_id,
            Membership.organization_id == org_id,
        )
    )
    if not result.scalar_one_or_none():
        raise HTTPException(403, "Not a member of this organization")


@router.get("/{org_id}/forecast")
async def get_forecast(
    org_id: str,
    hours: int = 12,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    ML Workload Prediction — Simulated Random Forest forecast.

    For MVP, uses a sinusoidal model with noise to simulate realistic
    traffic patterns (morning spike, afternoon steady, evening ramp).
    Real Random Forest model will replace this in Stage 4.
    """
    await verify_membership(current_user.id, org_id, db)

    now = datetime.now(timezone.utc)
    forecast = []

    for i in range(hours):
        future_time = now + timedelta(hours=i)
        hour = future_time.hour

        # Realistic traffic pattern: low at night, peak at business hours
        time_factor = math.sin(math.pi * (hour - 6) / 12) if 6 <= hour <= 18 else 0.1

        predicted_cpu = max(5, min(95,
            25 + 45 * time_factor + random.gauss(0, 5)
        ))
        predicted_requests = max(0,
            200 + 800 * time_factor + random.gauss(0, 40)
        )
        confidence = round(max(0.6, 0.95 - i * 0.025 + random.uniform(-0.03, 0.03)), 3)

        forecast.append({
            "hour": i,
            "timestamp": future_time.isoformat(),
            "predicted_cpu": round(predicted_cpu, 2),
            "predicted_requests": round(predicted_requests, 1),
            "confidence": confidence,
            "recommendation": _get_recommendation(predicted_cpu),
        })

    return {
        "org_id": org_id,
        "model": "RandomForest-Simulated-v1",
        "forecast_hours": hours,
        "generated_at": now.isoformat(),
        "forecast": forecast,
    }


def _get_recommendation(cpu: float) -> str:
    if cpu > 80:
        return "Scale Up — High load expected. Add 2 servers."
    elif cpu > 60:
        return "Monitor Closely — Moderate load. Consider scaling."
    elif cpu < 15:
        return "Scale Down — Low load. Reduce instances to save cost."
    else:
        return "Optimal — No action required."


@router.get("/{org_id}/history", response_model=list[PredictionOut])
async def get_prediction_history(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(Prediction)
        .where(Prediction.organization_id == org_id)
        .order_by(Prediction.timestamp.desc())
        .limit(50)
    )
    return result.scalars().all()
