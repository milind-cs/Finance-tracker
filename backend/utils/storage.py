import json
import os

DATA_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data.json")


def load_data() -> dict:
    with open(DATA_FILE, "r") as f:
        return json.load(f)


def save_data(data: dict) -> None:
    tmp = DATA_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(data, f, indent=2, default=str)
    os.replace(tmp, DATA_FILE)


def find_by_id(items: list, item_id: str):
    for i, item in enumerate(items):
        if item["id"] == item_id:
            return i, item
    return None, None
