import uuid
from sqlalchemy import Column, String, Float, JSON, Date, ForeignKey, Boolean, PrimaryKeyConstraint
from .database import Base
from datetime import date

class Gym(Base):
    __tablename__ = "gyms"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String, nullable=False)
    address = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    email = Column(String, nullable=True)
    expires_at = Column(Date, nullable=True)
    is_active = Column(Boolean, default=False)

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    username = Column(String, unique=True, nullable=False)
    password_hash = Column(String, nullable=False)
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, default="owner")

class License(Base):
    __tablename__ = "licenses"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    key = Column(String, unique=True, nullable=False)
    gym_name = Column(String, nullable=False)
    expires_at = Column(Date, nullable=False)
    is_active = Column(String, default="true")
    is_used = Column(Boolean, default=False)
    used_by_gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=True)

class Member(Base):
    __tablename__ = "members"
    id = Column(String, primary_key=True)
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    gender = Column(String, default="Male")
    body_measurements = Column(JSON, nullable=True)
    paid = Column(Float, default=0.0)
    remaining = Column(Float, default=0.0)
    payment_method = Column(String, default="Cash")
    membership_started_at = Column(Date, nullable=False)
    membership_expires_at = Column(Date, nullable=False)
    discount_type = Column(String, nullable=True)
    discount_value = Column(Float, nullable=True)
    discount_reason = Column(String, nullable=True)

class ExpenseCategory(Base):
    __tablename__ = "expense_categories"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)

class Expense(Base):
    __tablename__ = "expenses"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    category_id = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    description = Column(String, nullable=True)
    date = Column(Date, nullable=False)

class AppSetting(Base):
    __tablename__ = "app_settings"
    key = Column(String)
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"))
    value = Column(String)
    __table_args__ = (
        PrimaryKeyConstraint('key', 'gym_id'),
    )

class RetailItem(Base):
    __tablename__ = "retail_items"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    created_by = Column(String, nullable=True)

class RetailSale(Base):
    __tablename__ = "retail_sales"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    item_id = Column(String, ForeignKey("retail_items.id", ondelete="SET NULL"), nullable=True)
    item_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    payment_method = Column(String, default="Cash")
    date = Column(Date, nullable=False, default=date.today)
    created_at = Column(String, nullable=True)

class Checkin(Base):
    __tablename__ = "checkins"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, ForeignKey("gyms.id", ondelete="CASCADE"), nullable=False)
    member_id = Column(String, nullable=False)
    member_name = Column(String, nullable=False)
    status_at_checkin = Column(String, nullable=False)  # active | expiring | expired
    checked_in_at = Column(String, nullable=False)      # ISO 8601 datetime string

class ErrorLog(Base):
    __tablename__ = "error_logs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    gym_id = Column(String, nullable=True)  # No FK — logs survive gym deletion
    route = Column(String, nullable=True)
    error_message = Column(String, nullable=False)
    timestamp = Column(String, nullable=False)  # ISO 8601 string
