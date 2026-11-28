from enum import Enum
from fastapi import HTTPException, status


class Role(str, Enum):
    SUPER_ADMIN = "super_admin"
    OWNER = "owner"
    CLOUD_ADMIN = "cloud_admin"
    VIEWER = "viewer"


ROLE_HIERARCHY = {
    Role.SUPER_ADMIN: 4,
    Role.OWNER: 3,
    Role.CLOUD_ADMIN: 2,
    Role.VIEWER: 1,
}


def require_role(user_role: str, minimum_role: Role):
    """Raise 403 if user's role is below the required level."""
    user_level = ROLE_HIERARCHY.get(Role(user_role), 0)
    required_level = ROLE_HIERARCHY[minimum_role]
    if user_level < required_level:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Role '{minimum_role.value}' or higher required.",
        )
