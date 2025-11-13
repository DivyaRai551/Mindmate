from flask import Flask, render_template
from flask_cors import CORS
from auth import auth_bp
from journals import journal_bp
from chatbot import chatbot_bp
from db import get_db
from flask_jwt_extended import JWTManager
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "supersecret")
jwt = JWTManager(app)

# ✅ Register Blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(journal_bp)
app.register_blueprint(chatbot_bp)

# ✅ HTML routes
@app.route("/")
def home():
    return render_template("index.html")

@app.route("/login")
def login_page():
    return render_template("login.html")

@app.route("/register")
def register_page():
    return render_template("register.html")

@app.route("/dashboard")
def dashboard_page():
    return render_template("dashboard.html")

if __name__ == "__main__":
    app.run(debug=True)
