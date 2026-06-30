import os
import traceback
from datetime import datetime, timedelta, date
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, Header, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from sqlalchemy import text
from sqlalchemy.orm import Session

from . import crud, schemas, models
from .database import engine, get_db, SessionLocal

# Create tables on startup
models.Base.metadata.create_all(bind=engine)

# --- SQLite migrations for existing databases ---
def run_migrations():
    """Safely add new columns to existing tables without losing data."""
    migrations = [
        "ALTER TABLE gyms ADD COLUMN phone TEXT",
        "ALTER TABLE gyms ADD COLUMN email TEXT",
        "ALTER TABLE members ADD COLUMN payment_method TEXT DEFAULT 'Cash'",
        "ALTER TABLE retail_sales ADD COLUMN payment_method TEXT DEFAULT 'Cash'",
        "ALTER TABLE retail_sales ADD COLUMN created_at TEXT",
        "ALTER TABLE retail_items ADD COLUMN created_by TEXT",
        "UPDATE users SET role='cashier' WHERE role='staff'",
        """CREATE TABLE IF NOT EXISTS checkins (
            id TEXT PRIMARY KEY,
            gym_id TEXT NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
            member_id TEXT NOT NULL,
            member_name TEXT NOT NULL,
            status_at_checkin TEXT NOT NULL,
            checked_in_at TEXT NOT NULL
        )""",
        "ALTER TABLE members ADD COLUMN discount_type TEXT",
        "ALTER TABLE members ADD COLUMN discount_value REAL",
        "ALTER TABLE members ADD COLUMN discount_reason TEXT",
    ]
    with engine.connect() as conn:
        for sql in migrations:
            try:
                conn.execute(text(sql))
                conn.commit()
            except Exception:
                pass  # Column already exists — safe to ignore

run_migrations()

# Auth Configuration
SECRET_KEY = os.getenv("JWT_SECRET", "iron-pulse-secret-key-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440 # 24 hours

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

app = FastAPI(title="IronPulse API V2 (SQLite Only)")

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc):
    print(f"Validation Error: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": exc.errors()},
    )

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch all unhandled exceptions, log them to DB, return a clean 500."""
    # Skip HTTPException — those are intentional responses, not bugs
    if isinstance(exc, HTTPException):
        from fastapi.responses import JSONResponse as _JSONResponse
        return _JSONResponse(status_code=exc.status_code, content={"detail": exc.detail})
    try:
        db = SessionLocal()
        try:
            gym_id = None
            auth_header = request.headers.get("authorization", "")
            if auth_header.startswith("Bearer "):
                token = auth_header[7:]
                try:
                    payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
                    gym_id = payload.get("gym_id")
                except Exception:
                    pass
            tb = traceback.format_exc()
            crud.create_error_log(db, gym_id, str(request.url.path), f"{exc}\n---\n{tb}")
        finally:
            db.close()
    except Exception:
        pass  # Never let logging failure crash the response
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Auth Helpers ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        gym_id: str = payload.get("gym_id")
        role: str = payload.get("role")
        if username is None or gym_id is None or role is None:
            raise credentials_exception
        token_data = schemas.TokenData(username=username, gym_id=gym_id, role=role)
    except JWTError:
        raise credentials_exception
    
    user = crud.get_user_by_username(db, username=token_data.username)
    if user is None:
        raise credentials_exception
    
    # Return as dict for consistency with frontend expectations
    return {
        "id": user.id,
        "username": user.username,
        "password_hash": user.password_hash,
        "gym_id": user.gym_id,
        "role": user.role
    }

async def get_current_active_gym(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    gym = crud.get_gym(db, current_user['gym_id'])
    if not gym:
        raise HTTPException(status_code=404, detail="Gym not found")
    
    if not gym.is_active:
        raise HTTPException(status_code=403, detail="License not activated")
    
    if gym.expires_at and gym.expires_at < date.today():
        raise HTTPException(status_code=403, detail="License Expired")
    
    return gym

async def get_admin_user(current_user = Depends(get_current_user)):
    if current_user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# --- Public Routes ---
@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = crud.get_user_by_username(db, username=form_data.username)
    
    if not user or not crud.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(data={"sub": user.username, "gym_id": user.gym_id, "role": user.role})
    return {"access_token": access_token, "token_type": "bearer"}

# --- Admin Routes ---
@app.get("/admin/gyms", dependencies=[Depends(get_admin_user)])
def read_all_gyms(db: Session = Depends(get_db)):
    return crud.get_all_gyms_stats(db)

@app.get("/admin/licenses", dependencies=[Depends(get_admin_user)])
def read_all_licenses(db: Session = Depends(get_db)):
    return crud.get_all_licenses(db)

@app.delete("/admin/licenses/used", dependencies=[Depends(get_admin_user)])
def delete_used_licenses(db: Session = Depends(get_db)):
    return crud.clear_used_licenses(db)

@app.post("/admin/gyms", dependencies=[Depends(get_admin_user)])
def create_new_gym(gym: schemas.GymCreate, db: Session = Depends(get_db)):
    return crud.create_gym(db, gym)

@app.post("/admin/users", dependencies=[Depends(get_admin_user)])
def create_new_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    res = crud.create_user(db, user)
    if not res:
        raise HTTPException(status_code=400, detail="Username already exists")
    return res

@app.post("/admin/licenses/generate", dependencies=[Depends(get_admin_user)])
def generate_new_license(data: dict, db: Session = Depends(get_db)):
    return crud.generate_license(db, data['gym_name'], data.get('days', 30))

@app.patch("/admin/gyms/{gym_id}/expiry", dependencies=[Depends(get_admin_user)])
def update_gym_expiry(gym_id: str, data: dict, db: Session = Depends(get_db)):
    new_expiry_str = data.get('expires_at')
    if not new_expiry_str: raise HTTPException(status_code=400, detail="Expiry date required")
    try:
        new_expiry = date.fromisoformat(new_expiry_str)
        res = crud.update_gym_expiry(db, gym_id, new_expiry)
        if not res: raise HTTPException(status_code=404)
        return res
    except ValueError: raise HTTPException(status_code=400, detail="Invalid date format")

@app.post("/admin/users/{user_id}/reset-password", dependencies=[Depends(get_admin_user)])
def admin_reset_password(user_id: str, update: schemas.PasswordUpdate, db: Session = Depends(get_db)):
    res = crud.update_user_password(db, user_id, update.new_password)
    if not res: raise HTTPException(status_code=404, detail="User not found")
    return {"status": "Password reset successful"}

@app.get("/admin/error-logs", dependencies=[Depends(get_admin_user)])
def get_error_logs(db: Session = Depends(get_db)):
    return crud.get_error_logs(db)

@app.delete("/admin/error-logs", dependencies=[Depends(get_admin_user)])
def clear_error_logs(db: Session = Depends(get_db)):
    crud.clear_error_logs(db)
    return {"status": "Error logs cleared"}

# --- Owner Routes (Staff Management) ---
@app.get("/owner/staff", response_model=List[schemas.User])
def read_my_staff(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user['role'] != 'owner':
        raise HTTPException(status_code=403, detail="Owner access required")
    # Fetch all staff for this gym
    staff = db.query(models.User).filter(models.User.gym_id == current_user['gym_id'], models.User.role == 'cashier').all()
    return staff

@app.post("/owner/staff", response_model=schemas.User)
def create_staff_account(user_in: schemas.StaffCreate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user['role'] != 'owner':
        raise HTTPException(status_code=403, detail="Owner access required")
    full_user = schemas.UserCreate(username=user_in.username, password=user_in.password, gym_id=current_user['gym_id'], role="cashier")
    res = crud.create_user(db, full_user)
    if not res: raise HTTPException(status_code=400, detail="Username already exists")
    return res

@app.delete("/owner/staff/{staff_id}")
def delete_staff_account(staff_id: str, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user['role'] != 'owner':
        raise HTTPException(status_code=403, detail="Owner access required")
    db.query(models.User).filter(models.User.id == staff_id, models.User.gym_id == current_user['gym_id'], models.User.role == 'cashier').delete()
    db.commit()
    return {"status": "Staff deleted"}

@app.post("/owner/staff/{staff_id}/reset-password")
def owner_reset_staff_password(staff_id: str, update: schemas.PasswordUpdate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user['role'] != 'owner':
        raise HTTPException(status_code=403, detail="Owner access required")
    target = db.query(models.User).filter(models.User.id == staff_id, models.User.gym_id == current_user['gym_id'], models.User.role == 'cashier').first()
    if not target:
        raise HTTPException(status_code=404, detail="Cashier not found")
    crud.update_user_password(db, staff_id, update.new_password)
    return {"status": "Password reset"}

# --- Protected Routes ---
@app.post("/licenses/activate", response_model=schemas.License)
async def activate_license(license_data: schemas.LicenseBase, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    res = crud.activate_gym_license(db, current_user['gym_id'], license_data.key)
    if not res:
        raise HTTPException(status_code=400, detail="Invalid or already used license key")
    return res

@app.post("/me/change-password")
async def change_my_password(update: schemas.PasswordUpdate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    crud.update_user_password(db, current_user['id'], update.new_password)
    return {"status": "Password updated"}

@app.patch("/gym/profile")
async def update_gym_profile(profile: schemas.GymProfileUpdate, current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Access denied")
    res = crud.update_gym_profile(db, current_user['gym_id'], profile.phone, profile.email, profile.address)
    if not res: raise HTTPException(status_code=404, detail="Gym not found")
    return res

@app.get("/me", response_model=schemas.User)
async def read_users_me(current_user = Depends(get_current_user)):
    return current_user

@app.get("/gym/status", response_model=schemas.Gym)
async def get_gym_status(current_user = Depends(get_current_user), db: Session = Depends(get_db)):
    gym = crud.get_gym(db, current_user['gym_id'])
    return gym

# --- Scoped Data Routes (Active License Required) ---

@app.get("/members/", response_model=List[schemas.Member])
def read_members(gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_members(db, gym.id)

@app.post("/members/", response_model=schemas.Member)
def create_member(member: schemas.MemberCreate, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.create_member(db, member, gym.id)

@app.delete("/members/{member_id}")
def delete_member(member_id: str, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Owner access required")
    crud.delete_member(db, member_id, gym.id)
    return {"status": "Member deleted"}

@app.patch("/members/{member_id}", response_model=schemas.Member)
def update_member_info(member_id: str, member_update: schemas.MemberUpdate, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    res = crud.update_member(db, member_id, member_update, gym.id)
    if not res: raise HTTPException(status_code=404, detail="Member not found")
    return res

@app.post("/members/{member_id}/renew", response_model=schemas.Member)
def renew_member_endpoint(member_id: str, payment: dict, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    res = crud.renew_member(db, member_id, payment.get('amount', 0), gym.id, payment.get('payment_method', 'Cash'))
    if not res: raise HTTPException(status_code=404, detail="Member not found")
    return res

@app.get("/categories/", response_model=List[schemas.ExpenseCategory])
def read_categories(gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_categories(db, gym.id)

@app.post("/categories/", response_model=schemas.ExpenseCategory)
def create_category(category: schemas.ExpenseCategoryCreate, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.create_category(db, category, gym.id)

@app.delete("/categories/{category_id}")
def delete_category(category_id: str, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Owner access required")
    crud.delete_category(db, category_id, gym.id)
    return {"status": "Category deleted"}

@app.get("/expenses/", response_model=List[schemas.Expense])
def read_expenses(gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_expenses(db, gym.id)

@app.post("/expenses/", response_model=schemas.Expense)
def create_expense(expense: schemas.ExpenseCreate, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.create_expense(db, expense, gym.id)

@app.patch("/expenses/{expense_id}", response_model=schemas.Expense)
def update_expense_endpoint(expense_id: str, expense_update: dict, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    res = crud.update_expense(db, expense_id, expense_update, gym.id)
    if not res: raise HTTPException(status_code=404, detail="Expense not found")
    return res

@app.get("/transactions")
def get_transactions(from_date: Optional[str] = None, to_date: Optional[str] = None, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_transactions(db, gym.id, from_date, to_date)

@app.get("/analytics/summary", response_model=schemas.FinancialSummary)
def read_financial_summary(month: Optional[int] = None, year: Optional[int] = None, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Financial access restricted")
    return crud.get_financial_summary(db, gym.id, month, year)

@app.get("/settings/{key}", response_model=schemas.AppSetting)
def read_setting(key: str, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    res = crud.get_setting(db, key, gym.id)
    if not res: raise HTTPException(status_code=404)
    return res

@app.post("/settings/", response_model=schemas.AppSetting)
def create_setting(setting: schemas.AppSettingBase, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.set_setting(db, setting.key, setting.value, gym.id)

# --- Retail POS ---
@app.get("/retail/items", response_model=List[schemas.RetailItem])
def read_retail_items(gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_retail_items(db, gym.id)

@app.post("/retail/items", response_model=schemas.RetailItem)
def create_retail_item(item: schemas.RetailItemCreate, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.create_retail_item(db, item, gym.id, created_by=current_user['id'])

@app.patch("/retail/items/{item_id}", response_model=schemas.RetailItem)
def update_retail_item_price(item_id: str, update: schemas.RetailItemUpdate, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Owner access required")
    res = crud.update_retail_item_price(db, item_id, update.price, gym.id)
    if not res:
        raise HTTPException(status_code=404, detail="Item not found")
    return res

@app.delete("/retail/items/{item_id}")
def delete_retail_item(item_id: str, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    item = db.query(models.RetailItem).filter(models.RetailItem.id == item_id, models.RetailItem.gym_id == gym.id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if current_user['role'] not in ['owner', 'admin']:
        if item.created_by != current_user['id']:
            raise HTTPException(status_code=403, detail="You can only delete items you created")
    crud.delete_retail_item(db, item_id, gym.id)
    return {"status": "Item deleted"}

@app.get("/retail/sales")
def get_retail_sales(gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    return crud.get_retail_sales(db, gym.id)

@app.delete("/retail/sales/{sale_id}")
def delete_retail_sale(sale_id: str, current_user = Depends(get_current_user), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    if current_user['role'] not in ['owner', 'admin']:
        raise HTTPException(status_code=403, detail="Owner access required")
    crud.delete_retail_sale(db, sale_id, gym.id)
    return {"status": "Sale deleted"}

@app.post("/retail/sales/{item_id}", response_model=schemas.RetailSale)
def record_retail_sale(item_id: str, data: schemas.SaleRequest = schemas.SaleRequest(), gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    res = crud.record_retail_sale(db, item_id, gym.id, data.payment_method)
    if not res: raise HTTPException(status_code=404, detail="Item not found")
    return res

# --- Check-ins ---
@app.post("/checkins", response_model=schemas.Checkin)
def create_checkin(data: schemas.CheckinCreate, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    member = db.query(models.Member).filter(
        models.Member.id == data.member_id, models.Member.gym_id == gym.id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="Member not found")
    today = date.today()
    expires = member.membership_expires_at
    if expires < today:
        status = "expired"
    elif expires <= today + timedelta(days=5):
        status = "expiring"
    else:
        status = "active"
    return crud.record_checkin(db, gym.id, member.id, member.name, status)

@app.get("/checkins", response_model=List[schemas.Checkin])
def get_checkins(date: Optional[str] = None, gym = Depends(get_current_active_gym), db: Session = Depends(get_db)):
    date_str = date or str(datetime.now().date())
    return crud.get_checkins(db, gym.id, date_str)

@app.get("/")
def health_check():

    return {"status": "online", "version": "2.0 (SQLite Only)"}
