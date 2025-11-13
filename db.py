from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")

if not MONGO_URI:
    raise ValueError("❌ MONGO_URI not found. Check your .env file!")

client = MongoClient(MONGO_URI)
db = client["mindmate"]

print("✅ Connected to MongoDB successfully!")

def get_db():
    return db
