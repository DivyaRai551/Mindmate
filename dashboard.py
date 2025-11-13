from flask import Blueprint, jsonify, request
from db import get_db
from datetime import datetime

dashboard_bp = Blueprint("dashboard", __name__)

@dashboard_bp.route("/api/dashboard/<email>", methods=["GET"])
def get_dashboard_data(email):
    db = get_db()
    chats = list(db.chat_history.find({"email": email}))

    if not chats:
        return jsonify({
            "total_messages": 0,
            "positive": 0,
            "negative": 0,
            "neutral": 0,
            "average_mood": 0
        }), 200

    total = len(chats)
    mood_scores = {"happy": 5, "calm": 4, "neutral": 3, "anxious": 2, "sad": 1, "angry": 1}

    positive = sum(1 for c in chats if c["emotion"] in ["happy", "calm"])
    negative = sum(1 for c in chats if c["emotion"] in ["sad", "angry", "anxious"])
    neutral = sum(1 for c in chats if c["emotion"] == "neutral")

    avg_mood = sum(mood_scores.get(c["emotion"], 3) for c in chats) / total

    return jsonify({
        "total_messages": total,
        "positive": positive,
        "negative": negative,
        "neutral": neutral,
        "average_mood": round(avg_mood, 2)
    }), 200
