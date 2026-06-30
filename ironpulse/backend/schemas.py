from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import date, datetime

# Auth & Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    gym_id: Optional[str] = None
    role: Optional[str] = None


class UserBase(BaseModel):
    username: str
    gym_id: str
    role: str = "owner"

class UserCreate(UserBase):
    password: str

class StaffCreate(BaseModel):
    username: str
    password: str

class User(UserBase):
    id: str
    class Config:
        from_attributes = True

# Gym
class GymBase(BaseModel):
    name: str
    address: Optional[str] = None
    monthly_fee: Optional[float] = None
    phone: Optional[str] = None
    email: Optional[str] = None

class GymCreate(GymBase):
    pass

class GymProfileUpdate(BaseModel):
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None

class Gym(GymBase):
    id: str
    expires_at: Optional[date] = None
    is_active: bool = False
    class Config:
        from_attributes = True

# Existing models updated with gym_id as UUID string
class AppSettingBase(BaseModel):
    key: str
    value: str
    gym_id: str

class AppSetting(AppSettingBase):
    class Config:
        from_attributes = True

class MemberBase(BaseModel):
    id: str
    name: str
    gym_id: Optional[str] = None
    gender: Optional[str] = "Male"
    body_measurements: Optional[Dict[str, Any]] = None
    paid: float = 0.0
    remaining: float = 0.0
    payment_method: Optional[str] = "Cash"
    membership_started_at: Optional[date] = None
    membership_expires_at: Optional[date] = None
    discount_type: Optional[str] = None
    discount_value: Optional[float] = None
    discount_reason: Optional[str] = None

class MemberCreate(MemberBase):
    default_fee: Optional[float] = None

class MemberUpdate(BaseModel):
    name: Optional[str] = None
    paid: Optional[float] = None
    payment_method: Optional[str] = None
    membership_started_at: Optional[date] = None
    membership_expires_at: Optional[date] = None

class Member(MemberBase):
    class Config:
        from_attributes = True

class PasswordUpdate(BaseModel):
    new_password: str

class ExpenseCategoryBase(BaseModel):
    name: str
    gym_id: str

class ExpenseCategoryCreate(ExpenseCategoryBase):
    pass

class ExpenseCategory(ExpenseCategoryBase):
    id: str
    class Config:
        from_attributes = True

class ExpenseBase(BaseModel):
    category_id: str
    gym_id: str
    amount: float
    description: Optional[str] = None
    date: date

class ExpenseCreate(ExpenseBase):
    pass

class Expense(ExpenseBase):
    id: str
    class Config:
        from_attributes = True

class FinancialSummary(BaseModel):
    total_revenue: float
    total_expenses: float
    net_profit: float

class LicenseBase(BaseModel):
    key: str

class License(LicenseBase):
    id: str
    gym_name: str
    expires_at: date
    is_active: str
    is_used: bool = False
    used_by_gym_id: Optional[str] = None
    class Config:
        from_attributes = True

# --- Retail POS ---
class RetailItemBase(BaseModel):
    name: str
    price: float
    gym_id: Optional[str] = None
    created_by: Optional[str] = None

class RetailItemCreate(RetailItemBase):
    pass

class RetailItemUpdate(BaseModel):
    price: float

class RetailItem(RetailItemBase):
    id: str
    class Config:
        from_attributes = True

class RetailSaleBase(BaseModel):
    item_id: Optional[str] = None
    item_name: str
    amount: float
    gym_id: Optional[str] = None
    payment_method: Optional[str] = "Cash"
    date: date
    created_at: Optional[str] = None

class RetailSaleCreate(RetailSaleBase):
    pass

class RetailSale(RetailSaleBase):
    id: str
    class Config:
        from_attributes = True

class SaleRequest(BaseModel):
    payment_method: Optional[str] = "Cash"

class Transaction(BaseModel):
    id: str
    type: str
    name: str
    amount: float
    payment_method: str
    date: str
    created_at: str

# --- Check-ins ---
class CheckinCreate(BaseModel):
    member_id: str

class Checkin(BaseModel):
    id: str
    gym_id: str
    member_id: str
    member_name: str
    status_at_checkin: str
    checked_in_at: str
    class Config:
        from_attributes = True

# --- Error Logs ---
class ErrorLogBase(BaseModel):
    gym_id: Optional[str] = None
    route: Optional[str] = None
    error_message: str
    timestamp: str

class ErrorLog(ErrorLogBase):
    id: str
    class Config:
        from_attributes = True
