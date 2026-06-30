import os
from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas
import bcrypt
from datetime import date, timedelta, datetime
import uuid

# --- Utils ---
def get_password_hash(password: str):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str):
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

# --- Users ---
def get_user_by_username(db: Session, username: str):
    return db.query(models.User).filter(models.User.username == username).first()

def create_user(db: Session, user: schemas.UserCreate):
    existing = get_user_by_username(db, user.username)
    if existing:
        return None
    hashed = get_password_hash(user.password)
    db_user = models.User(username=user.username, password_hash=hashed, gym_id=user.gym_id, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def update_user_password(db: Session, user_id: str, new_password: str):
    hashed = get_password_hash(new_password)
    db.query(models.User).filter(models.User.id == user_id).update({"password_hash": hashed})
    db.commit()
    return True

# --- Gyms ---
def get_gym(db: Session, gym_id: str):
    return db.query(models.Gym).filter(models.Gym.id == gym_id).first()

def create_gym(db: Session, gym: schemas.GymCreate):
    db_gym = models.Gym(name=gym.name, address=gym.address)
    db.add(db_gym)
    db.commit()
    db.refresh(db_gym)
    
    if gym.monthly_fee:
        set_setting(db, "default_monthly_fee", str(gym.monthly_fee), db_gym.id)
        
    return db_gym

def activate_gym_license(db: Session, gym_id: str, license_key: str):
    lic = db.query(models.License).filter(models.License.key == license_key, models.License.is_used == False).first()
    if not lic:
        return None
    
    db.query(models.Gym).filter(models.Gym.id == gym_id).update({
        "expires_at": lic.expires_at,
        "is_active": True
    })
    lic.is_used = True
    lic.used_by_gym_id = gym_id
    db.commit()
    return lic

def update_gym_profile(db: Session, gym_id: str, phone: str = None, email: str = None, address: str = None):
    update_data = {}
    if phone is not None: update_data["phone"] = phone
    if email is not None: update_data["email"] = email
    if address is not None: update_data["address"] = address
    if update_data:
        db.query(models.Gym).filter(models.Gym.id == gym_id).update(update_data)
        db.commit()
    return db.query(models.Gym).filter(models.Gym.id == gym_id).first()

# --- Settings ---
def get_setting(db: Session, key: str, gym_id: str):
    return db.query(models.AppSetting).filter(models.AppSetting.key == key, models.AppSetting.gym_id == gym_id).first()

def set_setting(db: Session, key: str, value: str, gym_id: str):
    s = get_setting(db, key, gym_id)
    if s:
        s.value = value
    else:
        s = models.AppSetting(key=key, value=value, gym_id=gym_id)
        db.add(s)
    db.commit()
    db.refresh(s)
    return s

# --- Members ---
def get_members(db: Session, gym_id: str):
    return db.query(models.Member).filter(models.Member.gym_id == gym_id).all()

def create_member(db: Session, member: schemas.MemberCreate, gym_id: str):
    fee = member.default_fee if member.default_fee is not None else 50.0
    start = member.membership_started_at or date.today()
    exp = member.membership_expires_at or (start + timedelta(days=30))

    db_m = models.Member(
        id=member.id,
        name=member.name,
        gym_id=gym_id,
        gender=member.gender,
        body_measurements=member.body_measurements,
        paid=member.paid,
        remaining=max(0.0, fee - member.paid),
        payment_method=member.payment_method or "Cash",
        membership_started_at=start,
        membership_expires_at=exp
    )
    db.add(db_m)
    db.commit()
    db.refresh(db_m)
    return db_m

def delete_member(db: Session, member_id: str, gym_id: str):
    db.query(models.Member).filter(models.Member.id == member_id, models.Member.gym_id == gym_id).delete()
    db.commit()
    return True

def update_member(db: Session, member_id: str, update: schemas.MemberUpdate, gym_id: str):
    up_data = update.dict(exclude_unset=True)
    db.query(models.Member).filter(models.Member.id == member_id, models.Member.gym_id == gym_id).update(up_data)
    db.commit()
    return db.query(models.Member).filter(models.Member.id == member_id).first()

def renew_member(db: Session, member_id: str, payment: float, gym_id: str, payment_method: str = "Cash"):
    s = get_setting(db, "default_monthly_fee", gym_id)
    fee = float(s.value) if s else 50.0

    today = date.today()
    next_month = today + timedelta(days=30)

    db.query(models.Member).filter(models.Member.id == member_id, models.Member.gym_id == gym_id).update({
        "paid": payment,
        "remaining": max(0.0, fee - payment),
        "payment_method": payment_method,
        "membership_started_at": today,
        "membership_expires_at": next_month
    })
    db.commit()
    return db.query(models.Member).filter(models.Member.id == member_id).first()

# --- Expenses ---
def get_categories(db: Session, gym_id: str):
    return db.query(models.ExpenseCategory).filter(models.ExpenseCategory.gym_id == gym_id).all()

def create_category(db: Session, category: schemas.ExpenseCategoryCreate, gym_id: str):
    c = models.ExpenseCategory(name=category.name, gym_id=gym_id)
    db.add(c)
    db.commit()
    db.refresh(c)
    return c

def delete_category(db: Session, category_id: str, gym_id: str):
    db.query(models.ExpenseCategory).filter(models.ExpenseCategory.id == category_id, models.ExpenseCategory.gym_id == gym_id).delete()
    db.commit()
    return True

def get_expenses(db: Session, gym_id: str):
    return db.query(models.Expense).filter(models.Expense.gym_id == gym_id).all()

def create_expense(db: Session, expense: schemas.ExpenseCreate, gym_id: str):
    db_expense = models.Expense(**expense.dict(), gym_id=gym_id)
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

def update_expense(db: Session, eid: str, update: dict, gym_id: str):
    db.query(models.Expense).filter(models.Expense.id == eid, models.Expense.gym_id == gym_id).update(update)
    db.commit()
    return db.query(models.Expense).filter(models.Expense.id == eid).first()

# --- Retail POS ---
def get_retail_items(db: Session, gym_id: str):
    return db.query(models.RetailItem).filter(models.RetailItem.gym_id == gym_id).all()

def create_retail_item(db: Session, item: schemas.RetailItemCreate, gym_id: str, created_by: str = None):
    db_item = models.RetailItem(name=item.name, price=item.price, gym_id=gym_id, created_by=created_by)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def update_retail_item_price(db: Session, item_id: str, price: float, gym_id: str):
    db.query(models.RetailItem).filter(models.RetailItem.id == item_id, models.RetailItem.gym_id == gym_id).update({"price": price})
    db.commit()
    return db.query(models.RetailItem).filter(models.RetailItem.id == item_id).first()

def delete_retail_item(db: Session, item_id: str, gym_id: str):
    db.query(models.RetailItem).filter(models.RetailItem.id == item_id, models.RetailItem.gym_id == gym_id).delete()
    db.commit()
    return True

def record_retail_sale(db: Session, item_id: str, gym_id: str, payment_method: str = "Cash"):
    item = db.query(models.RetailItem).filter(models.RetailItem.id == item_id, models.RetailItem.gym_id == gym_id).first()
    if not item:
        return None

    now = datetime.now()
    db_sale = models.RetailSale(
        gym_id=gym_id,
        item_id=item_id,
        item_name=item.name,
        amount=item.price,
        payment_method=payment_method,
        date=now.date(),
        created_at=now.isoformat(timespec='seconds')
    )
    db.add(db_sale)
    db.commit()
    db.refresh(db_sale)
    return db_sale

def delete_retail_sale(db: Session, sale_id: str, gym_id: str):
    db.query(models.RetailSale).filter(models.RetailSale.id == sale_id, models.RetailSale.gym_id == gym_id).delete()
    db.commit()
    return True

def get_retail_sales(db: Session, gym_id: str):
    return db.query(models.RetailSale).filter(models.RetailSale.gym_id == gym_id).all()

def get_transactions(db: Session, gym_id: str, from_date: str = None, to_date: str = None):
    transactions = []

    members = db.query(models.Member).filter(models.Member.gym_id == gym_id).all()
    for m in members:
        d = str(m.membership_started_at)
        if from_date and d < from_date: continue
        if to_date and d > to_date: continue
        transactions.append({
            "id": f"MBR-{m.id}",
            "type": "Member Fee",
            "name": m.name,
            "amount": m.paid,
            "payment_method": m.payment_method or "Cash",
            "date": d,
            "created_at": d + "T00:00:00",
            "discount_type": m.discount_type,
            "discount_value": m.discount_value,
            "discount_reason": m.discount_reason,
        })

    sales = db.query(models.RetailSale).filter(models.RetailSale.gym_id == gym_id).all()
    for s in sales:
        d = str(s.date)
        if from_date and d < from_date: continue
        if to_date and d > to_date: continue
        transactions.append({
            "id": f"RTL-{s.id}",
            "type": "Retail Sale",
            "name": s.item_name,
            "amount": s.amount,
            "payment_method": s.payment_method or "Cash",
            "date": d,
            "created_at": s.created_at or (d + "T00:00:00"),
        })

    transactions.sort(key=lambda x: x["created_at"], reverse=True)
    return transactions

# --- Analytics ---
def get_financial_summary(db: Session, gym_id: str, month: int = None, year: int = None):
    # Members Income
    m_q = db.query(models.Member).filter(models.Member.gym_id == gym_id)
    if month and year:
        ms = [m for m in m_q.all() if m.membership_started_at.month == month and m.membership_started_at.year == year]
    else:
        ms = m_q.all()
    member_revenue = sum([m.paid for m in ms])

    # Retail Sales Income
    s_q = db.query(models.RetailSale).filter(models.RetailSale.gym_id == gym_id)
    if month and year:
        ss = [s for s in s_q.all() if s.date.month == month and s.date.year == year]
    else:
        ss = s_q.all()
    retail_revenue = sum([s.amount for s in ss])

    # Total Expenses
    e_q = db.query(models.Expense).filter(models.Expense.gym_id == gym_id)
    if month and year:
        es = [e for e in e_q.all() if e.date.month == month and e.date.year == year]
    else:
        es = e_q.all()
    expenses_sum = sum([e.amount for e in es])
    
    total_revenue = member_revenue + retail_revenue
    return {"total_revenue": total_revenue, "total_expenses": expenses_sum, "net_profit": total_revenue - expenses_sum}

# --- Admin ---
def get_all_gyms_stats(db: Session):
    gyms = db.query(models.Gym).all()
    stats = []
    for g in gyms:
        ms = db.query(models.Member).filter(models.Member.gym_id == g.id).all()
        us = db.query(models.User).filter(models.User.gym_id == g.id).first()
        rs = db.query(models.RetailSale).filter(models.RetailSale.gym_id == g.id).all()
        
        member_revenue = sum([m.paid for m in ms])
        retail_revenue = sum([r.amount for r in rs])
        
        male_count = len([m for m in ms if m.gender == 'Male'])
        female_count = len([m for m in ms if m.gender == 'Female'])
        lgbt_count = len([m for m in ms if m.gender == 'LGBT'])
        
        unused_key = db.query(models.License).filter(models.License.gym_name == g.name, models.License.is_used == False).first()

        stats.append({
            "gym_id": g.id,
            "name": g.name,
            "address": g.address,
            "phone": g.phone,
            "email": g.email,
            "is_active": g.is_active,
            "expires_at": g.expires_at,
            "member_count": len(ms),
            "total_revenue": member_revenue + retail_revenue,
            "male_count": male_count,
            "female_count": female_count,
            "lgbt_count": lgbt_count,
            "has_unused_key": unused_key is not None,
            "owner": {"id": us.id, "username": us.username} if us else None
        })
    return stats

def update_gym_expiry(db: Session, gym_id: str, new_expiry: date):
    db.query(models.Gym).filter(models.Gym.id == gym_id).update({"expires_at": new_expiry, "is_active": True})
    db.commit()
    return db.query(models.Gym).filter(models.Gym.id == gym_id).first()

def generate_license(db: Session, name: str, days: int):
    existing = db.query(models.License).filter(models.License.gym_name == name, models.License.is_used == False).first()
    if existing:
        return existing
        
    new_key = f"IRON-{str(uuid.uuid4())[:8].upper()}"
    expiry = date.today() + timedelta(days=days)
    db_license = models.License(key=new_key, gym_name=name, expires_at=expiry)
    db.add(db_license)
    db.commit()
    db.refresh(db_license)
    return db_license

def get_all_licenses(db: Session):
    return db.query(models.License).all()

def clear_used_licenses(db: Session):
    db.query(models.License).filter(models.License.is_used == True).delete()
    db.commit()
    return True

# --- Check-ins ---
def record_checkin(db: Session, gym_id: str, member_id: str, member_name: str, status: str):
    checkin = models.Checkin(
        gym_id=gym_id,
        member_id=member_id,
        member_name=member_name,
        status_at_checkin=status,
        checked_in_at=datetime.now().isoformat(timespec='seconds')
    )
    db.add(checkin)
    db.commit()
    db.refresh(checkin)
    return checkin

def get_checkins(db: Session, gym_id: str, date_str: str):
    return (
        db.query(models.Checkin)
        .filter(models.Checkin.gym_id == gym_id, models.Checkin.checked_in_at.startswith(date_str))
        .order_by(models.Checkin.checked_in_at.desc())
        .all()
    )

# --- Error Logs ---
def create_error_log(db: Session, gym_id: str, route: str, error_message: str):
    from datetime import datetime
    log = models.ErrorLog(
        gym_id=gym_id,
        route=route,
        error_message=str(error_message)[:2000],  # Cap at 2000 chars
        timestamp=datetime.utcnow().isoformat()
    )
    db.add(log)
    db.commit()
    return log

def get_error_logs(db: Session, limit: int = 100):
    return db.query(models.ErrorLog).order_by(models.ErrorLog.timestamp.desc()).limit(limit).all()

def clear_error_logs(db: Session):
    db.query(models.ErrorLog).delete()
    db.commit()
    return True
