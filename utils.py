# utils.py
import os
import time
import jwt
from passlib.hash import bcrypt
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET", "default_secret_key")
JWT_EXPIRY = 60 * 60 * 24 * 7  # 7 days

# -------------------------------
# Password Hashing
# -------------------------------
def hash_pw(password: str) -> str:
    """Encrypt a password before storing."""
    return bcrypt.hash(password)

def verify_pw(password: str, hashed: str) -> bool:
    """Check if entered password matches stored hash."""
    return bcrypt.verify(password, hashed)

# -------------------------------
# JWT Token Management
# -------------------------------
def make_token(user_id, email):
    """Create a JWT token for user authentication."""
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": int(time.time()) + JWT_EXPIRY
    }
    token = jwt.encode(payload, JWT_SECRET, algorithm="HS256")
    return token

def decode_token(token: str):
    """Decode JWT token and verify it."""
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise ValueError("Token expired. Please log in again.")
    except jwt.InvalidTokenError:
        raise ValueError("Invalid token.")
