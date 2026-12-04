import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# PostgreSQL example: postgresql://user:pass@localhost:5432/helpdesk
# Defaults to a local SQLite file so the app runs with zero setup.

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://USER_HERE:DB_PASSWORD_HERE@localhost:5432/DB_NAME_HERE")

if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
    engine_opts = {}
else:
    # Detect dead connections (PC sleep, network blip, DB restart) instead of hanging on them
    connect_args = {
        "connect_timeout": 10,
        "keepalives": 1,
        "keepalives_idle": 30,
        "keepalives_interval": 10,
        "keepalives_count": 3,
    }
    engine_opts = {"pool_recycle": 1800, "pool_timeout": 30}

engine = create_engine(DATABASE_URL, connect_args=connect_args, pool_pre_ping=True, **engine_opts)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
