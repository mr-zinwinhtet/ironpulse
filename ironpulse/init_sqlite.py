import bcrypt
from backend.database import engine, SessionLocal
from backend.models import Base, Gym, User, License, AppSetting

def init_db():
    print("Initializing SQLite database...")
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # 1. Create System Gym
    admin_gym_id = '00000000-0000-0000-0000-000000000000'
    if not db.query(Gym).filter(Gym.id == admin_gym_id).first():
        admin_gym = Gym(
            id=admin_gym_id,
            name="System Admin",
            address="System Core",
            is_active=True,
            expires_at=None # Admin never expires
        )
        db.add(admin_gym)
        print("Admin gym created.")

    # 2. Create Admin User
    if not db.query(User).filter(User.username == "admin").first():
        # Using your admin123 hash
        hashed = "$2b$12$4OJsoTXiVNhvVKmsgIkpyOc7KkjGEVfzjUeHnAZpS2gFbTKNje30y"
        admin_user = User(
            username="admin",
            password_hash=hashed,
            gym_id=admin_gym_id,
            role="admin"
        )
        db.add(admin_user)
        print("Admin user created.")

    # 3. Create Test License
    if not db.query(License).filter(License.key == "IRON-TEST-2026").first():
        from datetime import date, timedelta
        test_license = License(
            key="IRON-TEST-2026",
            gym_name="Owner Prototype",
            expires_at=date.today() + timedelta(days=30),
            is_active="true",
            is_used=False
        )
        db.add(test_license)
        print("Test license created.")

    db.commit()
    db.close()
    print("Database initialization complete!")

if __name__ == "__main__":
    init_db()
