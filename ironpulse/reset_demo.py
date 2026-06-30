"""
IronPulse Demo Reset Script
Run anytime to wipe and reseed demo data for client presentations.

  python reset_demo.py

Credentials after reset:
  Admin  : admin / admin123
  Owner  : owner / owner123
"""

import sqlite3
import os
import random
from datetime import date, timedelta, datetime
from dotenv import load_dotenv

load_dotenv()

DB_PATH = os.getenv("DB_PATH", "ironpulse.db").replace("\\", "/")

ADMIN_GYM_ID  = "00000000-0000-0000-0000-000000000000"
DEMO_GYM_ID   = "11111111-1111-1111-1111-111111111111"
DEMO_OWNER_ID = "22222222-2222-2222-2222-222222222222"

OWNER_HASH = "$2b$12$SxsMqkgimnmWKmLH70rIDOvp7fJllvnzppOgcYEcTqayg06RNHFQi"

PAYMENT_METHODS = ["Cash", "KPay", "Wave Pay", "CB Pay", "AYA Pay"]

def d(n):
    return str(date.today() + timedelta(days=n))

def dt(day_offset, hour, minute=0):
    base = datetime.now() + timedelta(days=day_offset)
    return base.replace(hour=hour, minute=minute, second=random.randint(0, 59), microsecond=0).isoformat(timespec='seconds')

def pm():
    return random.choice(PAYMENT_METHODS)

def reset():
    random.seed(42)
    print(f"Connecting to: {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = OFF")
    c = conn.cursor()

    print("Wiping demo data...")
    for tbl in ["checkins", "retail_sales", "retail_items", "expenses", "expense_categories",
                "members", "app_settings", "licenses"]:
        c.execute(f"DELETE FROM {tbl}")
    c.execute("DELETE FROM users WHERE role != 'admin'")
    c.execute(f"DELETE FROM gyms WHERE id != '{ADMIN_GYM_ID}'")

    # --- Demo Gym ---
    c.execute("""INSERT INTO gyms (id, name, address, phone, email, is_active, expires_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?)""",
              (DEMO_GYM_ID, "Power House Gym", "No. 45, Pyay Road, Yangon",
               "+95 9 777 123 456", "powerhouse.gym@gmail.com", True, d(60)))

    c.execute("""INSERT INTO users (id, username, password_hash, gym_id, role)
                 VALUES (?, ?, ?, ?, ?)""",
              (DEMO_OWNER_ID, "owner", OWNER_HASH, DEMO_GYM_ID, "owner"))

    c.execute("INSERT INTO app_settings (key, gym_id, value) VALUES (?, ?, ?)",
              ("default_monthly_fee", DEMO_GYM_ID, "100000"))

    # --- Categories ---
    cats = [("C1","Monthly Rent"),("C2","Electricity"),("C3","Staff Salary"),
            ("C4","Maintenance"),("C5","Fuel & Transport")]
    for cid, name in cats:
        c.execute("INSERT INTO expense_categories (id, gym_id, name) VALUES (?, ?, ?)",
                  (cid, DEMO_GYM_ID, name))

    # --- Members ---
    # Gym opened in April. Historical members (now expired) populate chart revenue for Apr/May.
    # Chart story: Apr (break-even) → May (+98K profit) → Jun (+180K profit, growing!)
    #
    # id, name, gender, paid, remaining, start_off, exp_off, payment_method

    # April opening members (3) — all expired, appear in Apr revenue column
    april_members = [
        ("HM01", "Mg Mg Lwin",      "Male",   100000,  0,     -73, -43, "KPay"),
        ("HM02", "Nilar Htun",       "Female", 100000,  0,     -71, -41, "Wave Pay"),
        ("HM03", "Ye Naing Win",     "Male",    80000, 20000,  -68, -38, "Cash"),
    ]

    # Extra May members (4, expired in early June) — boost May revenue above expenses
    may_extra = [
        ("HM04", "Phyu Sin Aung",    "Female", 100000,  0,     -49, -19, "KPay"),
        ("HM05", "Thura Myint",      "Male",   100000,  0,     -46, -16, "Wave Pay"),
        ("HM06", "Khin Yadanar",     "Female", 100000,  0,     -44, -14, "Cash"),
        ("HM07", "Zin Mar Soe",      "Female", 100000,  0,     -42, -12, "AYA Pay"),
    ]

    # Current active members (June starters, expire mid-July)
    active = [
        ("M01", "Kyaw Zayar Phyo",   "Male",   100000,  0,     -12, 18, "KPay"),
        ("M02", "Su Myat Noe",        "Female", 100000,  0,     -7,  23, "Wave Pay"),
        ("M03", "Aung Kaung Khant",   "Male",   100000,  0,     -18, 12, "Cash"),
        ("M04", "Ei Phyu Phyu",       "Female", 100000,  0,     -22, 8,  "CB Pay"),
        ("M05", "Pyae Sone Aung",     "Male",   100000,  0,     -9,  21, "KPay"),
        ("M06", "May Thazin",         "Female", 100000,  0,     -14, 16, "Cash"),
        ("M07", "Nay Lin Aung",       "Male",   100000,  0,     -19, 11, "AYA Pay"),
        ("M08", "Yadanar Myint",      "Female", 100000,  0,     -6,  24, "Wave Pay"),
    ]

    # Expiring soon (May starters, expire this week)
    expiring = [
        ("M09", "Min Khant Zaw",     "Male",   100000,  0,     -30, 0,  "Cash"),
        ("M10", "Thandar Soe",        "Female", 100000,  0,     -29, 1,  "KPay"),
        ("M11", "Wai Yan Kyaw",       "Male",   100000,  0,     -28, 2,  "Wave Pay"),
    ]

    # Expired (May starters, expired recently)
    expired = [
        ("M12", "Hnin Nu Wai",       "Female", 100000,  0,     -32, -2, "Cash"),
        ("M13", "Zay Yar Lin",        "Male",    80000, 20000,  -33, -3, "KPay"),
    ]

    # Partial payment (June starters)
    partial = [
        ("M14", "Kyal Sin Htoo",     "LGBT",    50000, 50000,  -4,  26, "Cash"),
        ("M15", "Thin Zar Wai",      "Female",  60000, 40000,  -11, 19, "Wave Pay"),
    ]

    all_members = april_members + may_extra + active + expiring + expired + partial
    for mid, name, gender, paid, rem, s, e, pay_m in all_members:
        c.execute("""INSERT INTO members (id, gym_id, name, gender, paid, remaining,
                     payment_method, membership_started_at, membership_expires_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                  (mid, DEMO_GYM_ID, name, gender, paid, rem, pay_m, d(s), d(e)))

    # --- Expenses ---
    # April opening (total ~280K ≈ April revenue → break-even opening month)
    # May operations (total ~815K < May revenue 913K → +98K profit)
    # June operations (total ~820K < June revenue 1,000K → +180K profit)
    expenses = [
        # April
        ("E01", "C1", 180000, "Gym Space Rent (Opening Half-Month)",  -72),
        ("E02", "C2",  30000, "Opening Month Electricity",             -68),
        ("E03", "C3",  70000, "Ko Aung Trainer Fee (Opening)",         -64),
        # May
        ("E04", "C1", 380000, "Gym Space Monthly Rent",                -35),
        ("E05", "C2",  80000, "Main Electricity Bill",                  -33),
        ("E06", "C3", 280000, "Ko Aung (Trainer) Monthly Pay",         -31),
        ("E07", "C4",  35000, "A/C Unit 1 Servicing",                  -28),
        ("E08", "C5",  40000, "Generator Diesel Top-up",                -24),
        # June
        ("E09", "C4",  12000, "Fluorescent Bulb Replacements",         -20),
        ("E10", "C5",  18500, "Staff Transport Allowance",              -17),
        ("E11", "C1", 380000, "Gym Space Monthly Rent",                 -4),
        ("E12", "C2",  75000, "Main Electricity Bill",                  -6),
        ("E13", "C3", 280000, "Ko Aung (Trainer) Monthly Pay",          -3),
        ("E14", "C4",   9500, "Shower Room Fixture Repair",             -9),
        ("E15", "C5",  45000, "Generator Diesel Top-up",                -2),
    ]
    for eid, cid, amt, desc, off in expenses:
        c.execute("""INSERT INTO expenses (id, gym_id, category_id, amount, description, date)
                     VALUES (?, ?, ?, ?, ?, ?)""",
                  (eid, DEMO_GYM_ID, cid, amt, desc, d(off)))

    # --- Retail Items ---
    retail_items = [
        ("R1", "Protein Shake (Chocolate)", 5500),
        ("R2", "Mineral Water (600ml)",      500),
        ("R3", "Energy Bar",                2000),
        ("R4", "Workout Gloves",            8500),
        ("R5", "Resistance Band",           4500),
        ("R6", "Gym Towel",                 3000),
    ]
    for rid, name, price in retail_items:
        c.execute("INSERT INTO retail_items (id, gym_id, name, price, created_by) VALUES (?, ?, ?, ?, ?)",
                  (rid, DEMO_GYM_ID, name, price, DEMO_OWNER_ID))

    # --- Retail Sales ---
    # May sales (days -40 to -25): ~33K retail to boost May revenue
    # June sales (days -13 to 0):  ~90K retail for current month
    sale_patterns = [
        # May
        (-40,  9, "R1", "KPay"),
        (-38, 11, "R4", "Wave Pay"),
        (-37, 16, "R2", "Cash"),
        (-35,  9, "R1", "KPay"),
        (-33, 14, "R2", "Cash"),
        (-31, 10, "R3", "Wave Pay"),
        (-29, 15, "R5", "AYA Pay"),
        (-27,  8, "R2", "Cash"),
        (-25, 11, "R1", "KPay"),
        # June
        (-13,  9, "R2", "Cash"),
        (-13, 11, "R1", "KPay"),
        (-13, 16, "R2", "Cash"),
        (-12,  8, "R3", "Wave Pay"),
        (-12, 13, "R2", "Cash"),
        (-12, 17, "R4", "KPay"),
        (-11, 10, "R1", "KPay"),
        (-11, 15, "R2", "Cash"),
        (-10,  9, "R6", "Wave Pay"),
        (-10, 11, "R2", "Cash"),
        (-10, 18, "R3", "CB Pay"),
        (-9,   8, "R2", "Cash"),
        (-9,  14, "R1", "KPay"),
        (-8,  10, "R5", "AYA Pay"),
        (-8,  16, "R2", "Cash"),
        (-7,   9, "R1", "Wave Pay"),
        (-7,  12, "R2", "Cash"),
        (-7,  17, "R3", "KPay"),
        (-6,  11, "R2", "Cash"),
        (-6,  15, "R6", "Cash"),
        (-5,   9, "R1", "KPay"),
        (-5,  10, "R2", "Cash"),
        (-5,  14, "R4", "Wave Pay"),
        (-4,   8, "R2", "Cash"),
        (-4,  13, "R3", "KPay"),
        (-3,   9, "R1", "CB Pay"),
        (-3,  11, "R2", "Cash"),
        (-3,  16, "R5", "KPay"),
        (-2,  10, "R2", "Cash"),
        (-2,  15, "R1", "Wave Pay"),
        (-2,  17, "R3", "Cash"),
        (-1,   9, "R2", "Cash"),
        (-1,  11, "R6", "KPay"),
        (-1,  14, "R1", "Wave Pay"),
        (-1,  18, "R2", "Cash"),
        ( 0,   8, "R2", "Cash"),
        ( 0,  10, "R1", "KPay"),
        ( 0,  11, "R3", "Wave Pay"),
        ( 0,  14, "R2", "Cash"),
    ]
    item_prices = {rid: price for rid, _, price in retail_items}
    for i, (day_off, hour, rid, pay_m) in enumerate(sale_patterns):
        import uuid as _uuid
        sid = str(_uuid.uuid4())
        created = dt(day_off, hour)
        sale_date = d(day_off)
        price = item_prices[rid]
        item_name = next(name for r, name, _ in retail_items if r == rid)
        c.execute("""INSERT INTO retail_sales
                     (id, gym_id, item_id, item_name, amount, payment_method, date, created_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                  (sid, DEMO_GYM_ID, rid, item_name, price, pay_m, sale_date, created))

    # --- Admin gym seed ---
    admin_cats = [("AC1","Monthly Rent"),("AC2","Utility Bills"),
                  ("AC3","Staff Salaries"),("AC4","Fuel"),("AC5","Maintenance")]
    for cid, name in admin_cats:
        c.execute("INSERT INTO expense_categories (id, gym_id, name) VALUES (?, ?, ?)",
                  (cid, ADMIN_GYM_ID, name))

    admin_members = [
        ("AM01","Kyaw Kyaw San",  "Male",   100000, 0,    -10, 20, "KPay"),
        ("AM02","Aung Chan Myae", "Male",   100000, 0,    -25, 5,  "Cash"),
        ("AM03","May Madi",       "Female", 100000, 0,    -40,-10, "Wave Pay"),
        ("AM04","Khin Myo Thu",   "Female", 100000, 0,    -28, 2,  "Cash"),
        ("AM05","Kyal Sin Htoo",  "LGBT",    50000,50000, -5,  25, "KPay"),
    ]
    for mid, name, gender, paid, rem, s, e, pay_m in admin_members:
        c.execute("""INSERT INTO members (id, gym_id, name, gender, paid, remaining,
                     payment_method, membership_started_at, membership_expires_at)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                  (mid, ADMIN_GYM_ID, name, gender, paid, rem, pay_m, d(s), d(e)))

    admin_expenses = [
        ("AE1","AC3",350000,"Ko Kyaw (Trainer) Salary",   -3),
        ("AE2","AC2",100000,"Electricity Bill",           -10),
        ("AE3","AC1",380000,"Monthly Rent",               -25),
    ]
    for eid, cid, amt, desc, off in admin_expenses:
        c.execute("""INSERT INTO expenses (id, gym_id, category_id, amount, description, date)
                     VALUES (?, ?, ?, ?, ?, ?)""",
                  (eid, ADMIN_GYM_ID, cid, amt, desc, d(off)))

    # --- Check-in History Seed (last 7 days, ~6 per day) ---
    # Mix of active (M01-M08), expiring (M09-M11), and expired (M12-M13) members
    # so all three badge colours appear in the history view.
    checkin_pool = [
        ("M01", "Kyaw Zayar Phyo",  "active"),
        ("M02", "Su Myat Noe",       "active"),
        ("M03", "Aung Kaung Khant",  "active"),
        ("M04", "Ei Phyu Phyu",      "active"),
        ("M05", "Pyae Sone Aung",    "active"),
        ("M06", "May Thazin",        "active"),
        ("M07", "Nay Lin Aung",      "active"),
        ("M08", "Yadanar Myint",     "active"),
        ("M09", "Min Khant Zaw",     "expiring"),
        ("M10", "Thandar Soe",       "expiring"),
        ("M11", "Wai Yan Kyaw",      "expiring"),
        ("M12", "Hnin Nu Wai",       "expired"),
        ("M13", "Zay Yar Lin",       "expired"),
    ]
    checkin_hours = [7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20]
    checkin_id_counter = [0]
    import uuid as _uuid

    for day_offset in range(-6, 1):  # -6 (6 days ago) through 0 (today)
        daily_pool = checkin_pool[:]
        random.shuffle(daily_pool)
        count = random.randint(5, 8)
        used_hours = random.sample(checkin_hours, min(count, len(checkin_hours)))
        used_hours.sort()
        for i, (mid, name, status) in enumerate(daily_pool[:count]):
            hour = used_hours[i]
            ts = dt(day_offset, hour, random.randint(0, 59))
            cid = str(_uuid.uuid4())
            c.execute("""INSERT INTO checkins
                         (id, gym_id, member_id, member_name, status_at_checkin, checked_in_at)
                         VALUES (?, ?, ?, ?, ?, ?)""",
                      (cid, DEMO_GYM_ID, mid, name, status, ts))

    conn.commit()
    conn.execute("PRAGMA foreign_keys = ON")
    conn.close()

    # Revenue vs expense summary for verification
    apr_rev = 100000 + 100000 + 80000
    apr_exp = 180000 + 30000 + 70000
    may_rev = (100000*8 + 80000) + (5500+8500+500+5500+500+2000+4500+500+5500)
    may_exp = 380000 + 80000 + 280000 + 35000 + 40000
    jun_rev = (100000*8 + 50000 + 60000) + (500+5500+500+2000+500+8500+5500+500+3000+500+2000+500+5500+4500+500+5500+500+2000+500+3000+5500+500+8500+500+2000+5500+500+4500+500+5500+3000+5500+500+2000+500)
    jun_exp = 12000 + 18500 + 380000 + 75000 + 280000 + 9500 + 45000

    print("\n[OK] Demo reset complete!\n")
    print("  Admin login  :  admin / admin123")
    print("  Owner login  :  owner / owner123\n")
    print(f"April   | Revenue: {apr_rev:>10,} MMK | Expenses: {apr_exp:>10,} MMK | {'PROFIT' if apr_rev>=apr_exp else 'LOSS'}: {abs(apr_rev-apr_exp):>8,} MMK")
    print(f"May     | Revenue: {may_rev:>10,} MMK | Expenses: {may_exp:>10,} MMK | {'PROFIT' if may_rev>=may_exp else 'LOSS'}: {abs(may_rev-may_exp):>8,} MMK")
    print(f"June    | Revenue: {jun_rev:>10,} MMK | Expenses: {jun_exp:>10,} MMK | {'PROFIT' if jun_rev>=jun_exp else 'LOSS'}: {abs(jun_rev-jun_exp):>8,} MMK")
    print(f"\nMembers: {len(all_members)} total (8 active, 3 expiring, 2 expired, 4 historical May, 3 historical Apr, 2 partial)")
    print(f"Sales  : {len(sale_patterns)} transactions (9 in May, 39 in June)")
    print(f"Expenses: {len(expenses)} entries (3 Apr, 5 May, 7 Jun)")
    print("\nNOTE: Log out and back in on any open browser tabs to pick up fresh data.\n")

if __name__ == "__main__":
    reset()
