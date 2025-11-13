from flask import Blueprint, request, jsonify
from db import journals

journal_bp = Blueprint("journal_bp", __name__)

@journal_bp.route("/api/journals/", methods=["POST"])
def save_journal():
    data = request.get_json()
    text = data.get("text")
    mood = data.get("mood")
    email = data.get("email")

    if not text or not email:
        return jsonify({"error": "Text and email are required"}), 400

    journals.insert_one({
        "text": text,
        "mood": mood,
        "email": email
    })

    return jsonify({"message": "Entry saved successfully!"}), 200


@journal_bp.route("/api/journals/<email>", methods=["GET"])
def get_journals(email):
    entries = list(journals.find({"email": email}, {"_id": 0}))
    return jsonify(entries)
