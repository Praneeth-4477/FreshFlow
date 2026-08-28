import sys
import os

# Add backend directory to python path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from app.core.database import SessionLocal
from app.seed.seed_data import seed_database
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def run():
    logger.info("Initializing database session for seeding...")
    db = SessionLocal()
    try:
        seed_database(db)
        logger.info("Database successfully seeded with Initial Demo Data!")
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    run()
