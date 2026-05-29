import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Configurable DB connection. Default to local SQLite if MySQL connection string isn't provided
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./biterush.db")

# Setup connection arguments. If SQLite, check_same_thread must be False
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL, connect_args=connect_args
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency to get db session state
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
