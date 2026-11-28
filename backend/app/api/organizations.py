from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database.connection import get_db
from app.models.user import User
from app.models.organization import Organization, Membership
from app.core.security import get_current_user
from app.schemas import OrgCreate, OrgOut, MembershipOut

router = APIRouter(prefix="/organizations", tags=["Organizations"])


async def get_user_membership(user_id: str, org_id: str, db: AsyncSession):
    result = await db.execute(
        select(Membership).where(
            Membership.user_id == user_id,
            Membership.organization_id == org_id,
        )
    )
    return result.scalar_one_or_none()


@router.post("", response_model=OrgOut, status_code=201)
async def create_organization(
    payload: OrgCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    org = Organization(name=payload.name, owner_id=current_user.id)
    db.add(org)
    await db.flush()
    membership = Membership(user_id=current_user.id, organization_id=org.id, role="owner")
    db.add(membership)
    return org


@router.get("", response_model=list[OrgOut])
async def list_my_organizations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Organization)
        .join(Membership, Membership.organization_id == Organization.id)
        .where(Membership.user_id == current_user.id)
    )
    return result.scalars().all()


@router.get("/{org_id}", response_model=OrgOut)
async def get_organization(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    membership = await get_user_membership(current_user.id, org_id, db)
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this organization")

    result = await db.execute(select(Organization).where(Organization.id == org_id))
    org = result.scalar_one_or_none()
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return org


@router.get("/{org_id}/members", response_model=list[MembershipOut])
async def list_members(
    org_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    membership = await get_user_membership(current_user.id, org_id, db)
    if not membership:
        raise HTTPException(status_code=403, detail="Not a member of this organization")

    result = await db.execute(
        select(Membership).where(Membership.organization_id == org_id)
    )
    return result.scalars().all()
