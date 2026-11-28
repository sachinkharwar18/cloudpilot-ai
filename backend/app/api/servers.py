from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.connection import get_db
from app.models.user import User
from app.models.organization import Membership
from app.models.server import Server
from app.core.security import get_current_user
from app.schemas import ServerCreate, ServerOut

router = APIRouter(prefix="/servers", tags=["Servers"])


async def verify_membership(user_id: str, org_id: str, db: AsyncSession):
    result = await db.execute(
        select(Membership).where(
            Membership.user_id == user_id,
            Membership.organization_id == org_id,
        )
    )
    m = result.scalar_one_or_none()
    if not m:
        raise HTTPException(status_code=403, detail="Not a member of this organization")
    return m


@router.post("/{org_id}/servers", response_model=ServerOut, status_code=201)
async def add_server(
    org_id: str,
    payload: ServerCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    server = Server(organization_id=org_id, **payload.model_dump())
    db.add(server)
    return server


@router.get("/{org_id}/servers", response_model=list[ServerOut])
async def list_servers(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(Server).where(Server.organization_id == org_id)
    )
    return result.scalars().all()


@router.patch("/{org_id}/servers/{server_id}/status")
async def update_server_status(
    org_id: str,
    server_id: str,
    status: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(Server).where(Server.id == server_id, Server.organization_id == org_id)
    )
    server = result.scalar_one_or_none()
    if not server:
        raise HTTPException(404, "Server not found")
    server.status = status
    return {"message": f"Server status updated to {status}"}


@router.delete("/{org_id}/servers/{server_id}", status_code=204)
async def delete_server(
    org_id: str,
    server_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await verify_membership(current_user.id, org_id, db)
    result = await db.execute(
        select(Server).where(Server.id == server_id, Server.organization_id == org_id)
    )
    server = result.scalar_one_or_none()
    if not server:
        raise HTTPException(404, "Server not found")
    await db.delete(server)
