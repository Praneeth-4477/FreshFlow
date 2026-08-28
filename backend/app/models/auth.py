from sqlalchemy import Column, String, ForeignKey, Boolean, Table
from sqlalchemy.orm import relationship
from .base import BaseModel

# Association table for User-Role (Many-to-Many)
user_role = Table(
    "user_role",
    BaseModel.metadata,
    Column("user_id", String, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("role_id", String, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)
)

# Association table for Role-Permission (Many-to-Many)
role_permission = Table(
    "role_permission",
    BaseModel.metadata,
    Column("role_id", String, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permission_id", String, ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True)
)

class User(BaseModel):
    __tablename__ = "users"
    
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    
    # Relationships
    roles = relationship("Role", secondary=user_role, back_populates="users")


class Role(BaseModel):
    __tablename__ = "roles"
    
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, nullable=True)
    
    # Relationships
    users = relationship("User", secondary=user_role, back_populates="roles")
    permissions = relationship("Permission", secondary=role_permission, back_populates="roles")


class Permission(BaseModel):
    __tablename__ = "permissions"
    
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, nullable=True)
    
    # Relationships
    roles = relationship("Role", secondary=role_permission, back_populates="permissions")
