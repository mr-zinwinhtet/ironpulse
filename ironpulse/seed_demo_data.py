import sqlite3
from datetime import date, timedelta
import uuid

def seed():
    conn = sqlite3.connect('ironpulse.db')
    cursor = conn.cursor()

    print("Cleaning up old demo data...")
    # Skip System Admin to keep your login
    cursor.execute("DELETE FROM members")
    cursor.execute("DELETE FROM expenses")
    cursor.execute("DELETE FROM expense_categories")
    cursor.execute("DELETE FROM users WHERE role != 'admin'")
    cursor.execute("DELETE FROM gyms WHERE id != '00000000-0000-0000-0000-000000000000'")

    # 1. SETUP SYSTEM ADMIN DATA (Marketing Flagship)
    admin_gym_id = '00000000-0000-0000-0000-000000000000'
    
    # Add Categories for Admin Gym
    cats_admin = [
        ('cat-1', 'Monthly Rent'),
        ('cat-2', 'Utility Bills'),
        ('cat-3', 'Staff Salaries'),
        ('cat-4', 'Fuel & Transportation'),
        ('cat-5', 'Maintenance')
    ]
    for cid, name in cats_admin:
        cursor.execute("INSERT OR IGNORE INTO expense_categories (id, gym_id, name) VALUES (?, ?, ?)", (cid, admin_gym_id, name))

    # Add 15 Members for a "Busy" look
    members_admin = [
        ("AM1", "Kyaw Zayar Phyo", "Male", 50000, 0, -5, 25),
        ("AM2", "Su Myat Noe", "Female", 50000, 0, -2, 28),
        ("AM3", "Aung Kaung Khant", "Male", 30000, 20000, -20, 10),
        ("AM4", "Ei Phyu Phyu", "Female", 50000, 0, -15, 15),
        ("AM5", "Min Khant Zaw", "LGBT", 50000, 0, -28, 2),
        ("AM6", "Thandar Soe", "Female", 20000, 30000, -29, 1),
        ("AM7", "Wai Yan Kyaw", "Male", 50000, 0, -40, -10),
        ("AM8", "Hnin Nu Wai", "Female", 50000, 0, -10, 20),
        ("AM9", "Pyae Sone Aung", "Male", 50000, 0, -5, 25),
        ("AM10", "May Thazin", "Female", 50000, 0, -8, 22),
        ("AM11", "Zay Yar Lin", "Male", 40000, 10000, -12, 18),
        ("AM12", "Kyal Sin Htoo", "LGBT", 50000, 0, -18, 12),
        ("AM13", "Arkar Hein", "Male", 50000, 0, -3, 27),
        ("AM14", "Nandar Aung", "Female", 50000, 0, -1, 29),
        ("AM15", "Ye Htet Aung", "Male", 50000, 0, -25, 5)
    ]
    for mid, name, gender, paid, rem, start_off, exp_off in members_admin:
        s_date = date.today() + timedelta(days=start_off)
        e_date = date.today() + timedelta(days=exp_off)
        cursor.execute("INSERT OR IGNORE INTO members (id, gym_id, name, gender, paid, remaining, membership_started_at, membership_expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                       (mid, admin_gym_id, name, gender, paid, rem, str(s_date), str(e_date)))

    # Specific Expenses provided by user
    expenses_admin = [
        ('exp-s1', 'cat-3', 450000, 'Trainer 1 - Monthly Salary', -2),
        ('exp-s2', 'cat-3', 450000, 'Trainer 2 - Monthly Salary', -2),
        ('exp-u1', 'cat-2', 150000, 'Main Electricity Charges', -10),
        ('exp-u2', 'cat-2', 25000, 'Water Supply Bill', -11),
        ('exp-f1', 'cat-4', 80000, 'Generator Fuel (Diesel)', -5),
        ('exp-f2', 'cat-4', 20000, 'Staff Travel Reimbursement', -15),
        ('exp-r1', 'cat-1', 600000, 'Gym Space Monthly Rent', -25),
        ('exp-m1', 'cat-5', 35000, 'A/C Servicing', -20)
    ]
    for eid, cid, amt, desc, off in expenses_admin:
        exp_date = date.today() + timedelta(days=off)
        cursor.execute("INSERT OR IGNORE INTO expenses (id, gym_id, category_id, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)",
                       (eid, admin_gym_id, cid, amt, desc, str(exp_date)))

    # 2. CREATE DEMO GYM (Client Gym)
    gym_id = str(uuid.uuid4())
    cursor.execute("INSERT INTO gyms (id, name, address, is_active, expires_at) VALUES (?, ?, ?, ?, ?)",
                   (gym_id, "Power House Yangon", "No. 45, Pyay Road, Yangon", True, str(date.today() + timedelta(days=60))))

    # 2. CREATE GYM OWNER (Login: owner / owner123)
    # Hash for owner123
    hashed_pw = "$2b$12$SxsMqkgimnmWKmLH70rIDOvp7fJllvnzppOgcYEcTqayg06RNHFQi"
    cursor.execute("INSERT INTO users (id, username, password_hash, gym_id, role) VALUES (?, ?, ?, ?, ?)",
                   (str(uuid.uuid4()), "owner", hashed_pw, gym_id, "owner"))

    # 3. CREATE EXPENSE CATEGORIES
    cats = [("C1", "Monthly Rent"), ("C2", "Electricity"), ("C3", "Staff Salary"), ("C4", "Maintenance")]
    for cid, name in cats:
        cursor.execute("INSERT INTO expense_categories (id, gym_id, name) VALUES (?, ?, ?)", (cid, gym_id, name))

    # 4. CREATE MEMBERS (Active, Expired, Expiring Soon)
    members = [
        ("M1", "Kyaw Kyaw San", "Male", 50000, 0, -10, 20),
        ("M2", "Aung Chan Myae", "Male", 30000, 20000, -25, 5),
        ("M3", "May Madi", "Female", 50000, 0, -40, -10),
        ("M4", "Khin Myo Thu", "Female", 50000, 0, -28, 2),
        ("M5", "Kyal Sin Htoo", "LGBT", 25000, 25000, -5, 25)
    ]
    for mid, name, gender, paid, rem, start_off, exp_off in members:
        s_date = date.today() + timedelta(days=start_off)
        e_date = date.today() + timedelta(days=exp_off)
        cursor.execute("INSERT INTO members (id, gym_id, name, gender, paid, remaining, membership_started_at, membership_expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                       (mid, gym_id, name, gender, paid, rem, str(s_date), str(e_date)))

    # 5. CREATE EXPENSES
    expenses = [
        ("E1", "C1", 600000, "Main Hall Rent", -5),
        ("E2", "C2", 150000, "Electricity Bill", -10),
        ("E3", "C3", 450000, "Trainer Salary", -2)
    ]
    for eid, cid, amt, desc, off in expenses:
        cursor.execute("INSERT INTO expenses (id, gym_id, category_id, amount, description, date) VALUES (?, ?, ?, ?, ?, ?)",
                       (eid, gym_id, cid, amt, desc, str(date.today() + timedelta(days=off))))

    # 6. SETUP MONTHLY FEE SETTING
    cursor.execute("INSERT INTO app_settings (key, gym_id, value) VALUES (?, ?, ?)", ("default_monthly_fee", gym_id, "50000"))

    conn.commit()
    conn.close()
    print("Demo Data Seeded Successfully!")
    print("Login with: owner / admin123")

if __name__ == "__main__":
    seed()
