from flask import Blueprint, request, jsonify
from flask_bcrypt import Bcrypt
from flask_jwt_extended import create_access_token
from datetime import timedelta
from db import get_db

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
bcrypt = Bcrypt()

# -------------------- REGISTER --------------------
@auth_bp.route("/register", methods=["POST"])
def register():
    try:
        db = get_db()
        data = request.get_json()
        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        if not all([name, email, password]):
            return jsonify({"error": "All fields are required"}), 400

        existing_user = db.users.find_one({"email": email})
        if existing_user:
            return jsonify({"error": "User already exists"}), 400

        hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")
        db.users.insert_one({
            "name": name,
            "email": email,
            "password": hashed_pw
        })

        token = create_access_token(identity=email, expires_delta=timedelta(days=1))
        print(f"✅ New user registered: {email}")
        return jsonify({
            "message": "Registered successfully",
            "token": token,
            "email": email
        }), 201

    except Exception as e:
        print("❌ Registration error:", e)
        return jsonify({"error": "Registration failed"}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    try:
        db = get_db()
        data = request.get_json()
        email = data.get("email")
        password = data.get("password")

        if not all([email, password]):
            return jsonify({"error": "Email and password required"}), 400

        user = db.users.find_one({"email": email})
        if not user:
            return jsonify({"error": "User not found"}), 404

        from flask_bcrypt import check_password_hash
        if not bcrypt.check_password_hash(user["password"], password):
            return jsonify({"error": "Incorrect password"}), 401

        token = create_access_token(identity=email, expires_delta=timedelta(days=1))
        print(f"✅ User logged in: {email}")

        return jsonify({
            "message": "Login successful",
            "token": token,
            "email": email
        }), 200

    except Exception as e:
        print("❌ Login error:", e)
        return jsonify({"error": str(e)}), 500
