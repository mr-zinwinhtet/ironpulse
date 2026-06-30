from backend.database import engine, Base
from backend.models import AppSetting, Member, ExpenseCategory, Expense

def init():
    print("Initializing database tables on Supabase...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully!")

if __name__ == "__main__":
    init()
