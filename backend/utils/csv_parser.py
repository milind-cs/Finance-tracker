import csv
import io
import uuid
from datetime import datetime, timezone

import pandas as pd
from dateutil import parser as dateparser

AMOUNT_COLS = {"amount", "debit", "credit", "value", "sum", "price"}
DATE_COLS = {"date", "transaction date", "posted date", "trans date", "valuedate", "posting date"}
DESC_COLS = {"description", "memo", "narrative", "details", "particulars", "reference"}
TYPE_COLS = {"type", "transaction type", "dr/cr"}

EXPORT_FIELDS = ["id", "date", "name", "type", "category", "amount", "notes", "created_at"]


def _find_col(headers: list, targets: set) -> str | None:
    for h in headers:
        if h.strip().lower() in targets:
            return h
    return None


def import_csv(file_bytes: bytes) -> dict:
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
    except Exception as e:
        return {"imported": 0, "skipped": 0, "errors": [f"Could not parse CSV: {e}"]}

    headers = list(df.columns)
    amount_col = _find_col(headers, AMOUNT_COLS)
    date_col = _find_col(headers, DATE_COLS)
    desc_col = _find_col(headers, DESC_COLS)
    type_col = _find_col(headers, TYPE_COLS)

    if not amount_col or not date_col:
        return {
            "imported": 0,
            "skipped": len(df),
            "errors": [f"Could not detect amount/date columns. Found: {headers}"],
        }

    imported, skipped, errors = [], 0, []
    now = datetime.now(timezone.utc).isoformat()

    for idx, row in df.iterrows():
        try:
            raw_amount = row[amount_col]
            if pd.isna(raw_amount) or str(raw_amount).strip() == "":
                skipped += 1
                continue
            amount = float(str(raw_amount).replace(",", "").replace("$", "").replace("€", "").strip())
            if amount == 0:
                skipped += 1
                continue

            raw_date = str(row[date_col]).strip()
            parsed_date = dateparser.parse(raw_date, dayfirst=False).strftime("%Y-%m-%d")

            txn_type = "expense"
            if type_col and not pd.isna(row.get(type_col, "")):
                val = str(row[type_col]).strip().lower()
                if any(k in val for k in ("credit", "cr", "income", "deposit")):
                    txn_type = "income"
            elif amount < 0:
                txn_type = "expense"
                amount = abs(amount)

            notes = str(row[desc_col]).strip() if desc_col and not pd.isna(row.get(desc_col, "")) else ""

            imported.append({
                "id": "txn_" + uuid.uuid4().hex,
                "amount": round(abs(amount), 2),
                "type": txn_type,
                "category": "Other",
                "date": parsed_date,
                "notes": notes,
                "created_at": now,
                "updated_at": now,
            })
        except Exception as e:
            errors.append(f"Row {idx + 2}: {e}")
            skipped += 1

    return {"transactions": imported, "imported": len(imported), "skipped": skipped, "errors": errors}


def export_csv(transactions: list) -> str:
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=EXPORT_FIELDS, extrasaction="ignore")
    writer.writeheader()
    for txn in sorted(transactions, key=lambda t: t["date"], reverse=True):
        writer.writerow({k: txn.get(k, "") for k in EXPORT_FIELDS})
    return output.getvalue()
