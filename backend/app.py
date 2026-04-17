import uuid
from collections import defaultdict
from datetime import datetime, timezone

from flask import Flask, jsonify, request, Response
from flask_cors import CORS

from utils.storage import load_data, save_data, find_by_id
from utils.csv_parser import import_csv, export_csv

app = Flask(__name__)
CORS(app)

VALID_TYPES = {"income", "expense"}


def _now():
    return datetime.now(timezone.utc).isoformat()


def _err(msg, code=400, field=None):
    body = {"error": msg}
    if field:
        body["field"] = field
    return jsonify(body), code


# ── Health ────────────────────────────────────────────────────────────────────

@app.route("/api/health")
def health():
    return jsonify({"status": "ok"})


# ── Transactions ──────────────────────────────────────────────────────────────

@app.route("/api/transactions", methods=["GET"])
def list_transactions():
    data = load_data()
    txns = data["transactions"]

    month = request.args.get("month")
    txn_type = request.args.get("type")
    category = request.args.get("category")

    if month:
        txns = [t for t in txns if t["date"].startswith(month)]
    if txn_type:
        txns = [t for t in txns if t["type"] == txn_type]
    if category:
        txns = [t for t in txns if t["category"].lower() == category.lower()]

    return jsonify(sorted(txns, key=lambda t: t["date"], reverse=True))


@app.route("/api/transactions", methods=["POST"])
def create_transaction():
    body = request.get_json(silent=True) or {}
    amount = body.get("amount")
    txn_type = body.get("type")
    category = body.get("category", "").strip()
    date = body.get("date", "").strip()
    notes = body.get("notes", "").strip()
    name = body.get("name", "").strip()

    if amount is None or amount <= 0:
        return _err("amount must be a positive number", field="amount")
    if txn_type not in VALID_TYPES:
        return _err("type must be 'income' or 'expense'", field="type")
    if not date:
        return _err("date is required", field="date")
    if not category:
        return _err("category is required", field="category")
    if not name:
        return _err("name is required", field="name")

    now = _now()
    txn = {
        "id": "txn_" + uuid.uuid4().hex,
        "name": name,
        "amount": round(float(amount), 2),
        "type": txn_type,
        "category": category,
        "date": date,
        "notes": notes,
        "created_at": now,
        "updated_at": now,
    }

    data = load_data()
    data["transactions"].append(txn)
    save_data(data)
    return jsonify(txn), 201


@app.route("/api/transactions/<txn_id>", methods=["PUT"])
def update_transaction(txn_id):
    data = load_data()
    idx, txn = find_by_id(data["transactions"], txn_id)
    if txn is None:
        return _err("Transaction not found", 404)

    body = request.get_json(silent=True) or {}
    if "amount" in body:
        if float(body["amount"]) <= 0:
            return _err("amount must be positive", field="amount")
        txn["amount"] = round(float(body["amount"]), 2)
    if "type" in body:
        if body["type"] not in VALID_TYPES:
            return _err("type must be 'income' or 'expense'", field="type")
        txn["type"] = body["type"]
    if "name" in body:
        txn["name"] = body["name"].strip()
    if "category" in body:
        txn["category"] = body["category"].strip()
    if "date" in body:
        txn["date"] = body["date"].strip()
    if "notes" in body:
        txn["notes"] = body["notes"].strip()

    txn["updated_at"] = _now()
    data["transactions"][idx] = txn
    save_data(data)
    return jsonify(txn)


@app.route("/api/transactions/<txn_id>", methods=["DELETE"])
def delete_transaction(txn_id):
    data = load_data()
    idx, txn = find_by_id(data["transactions"], txn_id)
    if txn is None:
        return _err("Transaction not found", 404)
    data["transactions"].pop(idx)
    save_data(data)
    return "", 204


# ── CSV Import / Export ───────────────────────────────────────────────────────

@app.route("/api/transactions/import", methods=["POST"])
def import_transactions():
    if "file" not in request.files:
        return _err("No file uploaded", field="file")
    file = request.files["file"]
    result = import_csv(file.read())
    if result["imported"] > 0:
        data = load_data()
        data["transactions"].extend(result["transactions"])
        save_data(data)
    result.pop("transactions", None)
    return jsonify(result), 200


@app.route("/api/transactions/export", methods=["GET"])
def export_transactions():
    data = load_data()
    csv_text = export_csv(data["transactions"])
    today = datetime.now().strftime("%Y-%m-%d")
    return Response(
        csv_text,
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename=transactions_{today}.csv"},
    )


# ── Budgets ───────────────────────────────────────────────────────────────────

@app.route("/api/budgets", methods=["GET"])
def list_budgets():
    data = load_data()
    budgets = data["budgets"]
    month = request.args.get("month")
    if month:
        budgets = [b for b in budgets if b["month"] == month]
    return jsonify(budgets)


@app.route("/api/budgets", methods=["POST"])
def create_budget():
    body = request.get_json(silent=True) or {}
    category = body.get("category", "").strip()
    month = body.get("month", "").strip()
    limit = body.get("limit")

    if not category:
        return _err("category is required", field="category")
    if not month:
        return _err("month is required (YYYY-MM)", field="month")
    if limit is None or float(limit) <= 0:
        return _err("limit must be a positive number", field="limit")

    data = load_data()
    # prevent duplicate budget for same category+month
    for b in data["budgets"]:
        if b["category"].lower() == category.lower() and b["month"] == month:
            return _err(f"Budget for {category} in {month} already exists")

    budget = {
        "id": "bud_" + uuid.uuid4().hex,
        "category": category,
        "month": month,
        "limit": round(float(limit), 2),
        "created_at": _now(),
    }
    data["budgets"].append(budget)
    save_data(data)
    return jsonify(budget), 201


@app.route("/api/budgets/<bud_id>", methods=["PUT"])
def update_budget(bud_id):
    data = load_data()
    idx, budget = find_by_id(data["budgets"], bud_id)
    if budget is None:
        return _err("Budget not found", 404)

    body = request.get_json(silent=True) or {}
    if "limit" in body:
        if float(body["limit"]) <= 0:
            return _err("limit must be positive", field="limit")
        budget["limit"] = round(float(body["limit"]), 2)
    if "category" in body:
        budget["category"] = body["category"].strip()

    data["budgets"][idx] = budget
    save_data(data)
    return jsonify(budget)


@app.route("/api/budgets/<bud_id>", methods=["DELETE"])
def delete_budget(bud_id):
    data = load_data()
    idx, budget = find_by_id(data["budgets"], bud_id)
    if budget is None:
        return _err("Budget not found", 404)
    data["budgets"].pop(idx)
    save_data(data)
    return "", 204


# ── Summary ───────────────────────────────────────────────────────────────────

@app.route("/api/summary", methods=["GET"])
def summary():
    data = load_data()
    txns = data["transactions"]
    month = request.args.get("month")

    if month:
        month_txns = [t for t in txns if t["date"].startswith(month)]
    else:
        month_txns = txns

    total_income = sum(t["amount"] for t in month_txns if t["type"] == "income")
    total_expenses = sum(t["amount"] for t in month_txns if t["type"] == "expense")

    by_category: dict = defaultdict(float)
    for t in month_txns:
        if t["type"] == "expense":
            by_category[t["category"]] += t["amount"]

    # last 12 months aggregation for charts
    monthly_map: dict = defaultdict(lambda: {"income": 0.0, "expenses": 0.0})
    for t in txns:
        m = t["date"][:7]
        if t["type"] == "income":
            monthly_map[m]["income"] += t["amount"]
        else:
            monthly_map[m]["expenses"] += t["amount"]

    monthly = [
        {"month": m, "income": round(v["income"], 2), "expenses": round(v["expenses"], 2)}
        for m, v in sorted(monthly_map.items())
    ]

    return jsonify({
        "total_income": round(total_income, 2),
        "total_expenses": round(total_expenses, 2),
        "net_balance": round(total_income - total_expenses, 2),
        "by_category": [
            {"category": k, "total": round(v, 2)}
            for k, v in sorted(by_category.items(), key=lambda x: x[1], reverse=True)
        ],
        "monthly": monthly,
    })


if __name__ == "__main__":
    app.run(debug=True, port=5001)
