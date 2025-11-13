from flask import Blueprint, request, jsonify
from db import get_db
from datetime import datetime

journal_bp = Blueprint("journals", __name__, url_prefix="/api/journals")

# -------------------- SAVE JOURNAL --------------------
@journal_bp.route("/", methods=["POST"])
def save_journal():
    try:
        db = get_db()
        data = request.get_json()

        email = data.get("email")
        text = data.get("text")
        mood = data.get("mood")

        if not all([email, text, mood]):
            return jsonify({"error": "Missing fields"}), 400

        # IMPORTANT: Timestamp added here
        entry = {
            "email": email,
            "text": text,
            "mood": mood,
            "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }

        db.journals.insert_one(entry)
        return jsonify({"message": "Journal saved successfully!"}), 201

    except Exception as e:
        print("❌ Error saving journal:", e)
        return jsonify({"error": "Failed to save journal"}), 500


# -------------------- GET USER JOURNAL ENTRIES --------------------
# -------------------- LOAD JOURNAL HISTORY --------------------
@journal_bp.route("/<email>", methods=["GET"])
def load_journals(email):
    try:
        db = get_db()
        entries = list(db.journals.find({"email": email}))

        formatted = []
        for e in entries:
            formatted.append({
                "text": e.get("text", ""),
                "mood": e.get("mood", "neutral"),
                "timestamp": e.get("timestamp", "No timestamp")
            })

        return jsonify(formatted), 200

    except Exception as e:
        print("❌ Error loading journals:", e)
        return jsonify({"error": "Failed to load journals"}), 500


# -------------------- SUMMARY FOR DASHBOARD --------------------
@journal_bp.route("/summary/<email>", methods=["GET"])
def journal_summary(email):
    db = get_db()
    entries = list(db.journals.find({"email": email}))

    summary = {
        "total": len(entries),
        "happy": sum(1 for e in entries if e["mood"] == "happy"),
        "neutral": sum(1 for e in entries if e["mood"] == "neutral"),
        "negative": sum(1 for e in entries if e["mood"] in ["sad", "anxious", "angry"])
    }

    return jsonify(summary), 200
@journal_bp.route("/summary/<email>", methods=["GET"])
def mood_summary(email):
    db = get_db()

    entries = list(db.journals.find({"email": email}))

    summary = {"positive": 0, "neutral": 0, "negative": 0}

    for e in entries:
        mood = e.get("mood", "").lower()
        if mood in ["happy", "calm"]:
            summary["positive"] += 1
        elif mood in ["neutral"]:
            summary["neutral"] += 1
        elif mood in ["sad", "anxious"]:
            summary["negative"] += 1

    return jsonify(summary), 200
