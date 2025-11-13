from flask import Blueprint, request, jsonify
from db import get_db
from openai import OpenAI
import os
from dotenv import load_dotenv
from datetime import datetime

# Load environment variables
load_dotenv()

# ✅ Define Blueprint with URL prefix
chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/api/chatbot")

# Initialize OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# -------------------- Emotion Detection --------------------
def detect_emotion(text):
    text = text.lower()
    if any(word in text for word in ["happy", "joy", "excited", "great"]):
        return "happy"
    elif any(word in text for word in ["sad", "upset", "unhappy", "cry"]):
        return "sad"
    elif any(word in text for word in ["angry", "mad", "furious"]):
        return "angry"
    elif any(word in text for word in ["anxious", "worried", "stressed"]):
        return "anxious"
    else:
        return "neutral"


# -------------------- CHATBOT RESPONSE --------------------
@chatbot_bp.route("/", methods=["POST"])
def chat_with_bot():
    db = get_db()
    data = request.get_json()
    message = data.get("message", "")
    email = data.get("email", "guest@example.com")

    if not message:
        return jsonify({"error": "No message provided"}), 400

    try:
        # Detect emotion
        emotion = detect_emotion(message)

        # Get AI reply from OpenAI
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are MindMate, a warm, empathetic emotional wellness companion."},
                {"role": "user", "content": message}
            ]
        )

        reply = response.choices[0].message.content.strip()

        # 🧠 Save chat in MongoDB
        db.chat_history.insert_one({
            "email": email,
            "user_message": message,
            "bot_reply": reply,
            "emotion": emotion,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        })

        return jsonify({"reply": reply, "emotion": emotion}), 200

    except Exception as e:
        print("❌ Chatbot error:", e)
        return jsonify({
            "reply": "Sorry, my mind seems to be resting right now 🧠💤. Please try again soon.",
            "emotion": "error"
        }), 500


# -------------------- FETCH CHAT HISTORY --------------------
@chatbot_bp.route("/history/<email>", methods=["GET"])
def get_chat_history(email):
    db = get_db()
    chats = list(db.chat_history.find({"email": email}).sort("timestamp", -1))

    formatted = [
        {
            "user_message": c["user_message"],
            "bot_reply": c["bot_reply"],
            "emotion": c["emotion"],
            "timestamp": c.get("timestamp", "")
        }
        for c in chats
    ]

    return jsonify(formatted), 200
