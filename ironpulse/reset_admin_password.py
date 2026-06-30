import bcrypt
import sqlite3
import os

# Connect to the DB
db_path = 'ironpulse.db'
print(f"Connecting to: {os.path.abspath(db_path)}")
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check current admin user
cursor.execute("SELECT id, username, role FROM users WHERE username = 'admin'")
row = cursor.fetchone()
if row:
    print(f"Found admin: id={row[0]}, username={row[1]}, role={row[2]}")
else:
    print("No admin user found! Check DB path.")
    conn.close()
    exit(1)

# Generate new bcrypt hash for admin123
new_hash = bcrypt.hashpw(b'admin123', bcrypt.gensalt()).decode('utf-8')
print(f"New hash: {new_hash}")

# Update password
cursor.execute("UPDATE users SET password_hash = ? WHERE username = 'admin'", (new_hash,))
conn.commit()
print(f"Rows updated: {cursor.rowcount}")
conn.close()
print("Done! You can now login with: admin / admin123")
