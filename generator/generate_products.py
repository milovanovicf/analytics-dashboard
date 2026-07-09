import json
from pathlib import Path

# Product master data (dimension). Kept in sync with the catalog used by
# generate_events.py.
PRODUCTS = [
    {"product_id": 101, "name": "Wireless Mouse",          "price_cents": 1999,  "category": "Mouse"},
    {"product_id": 102, "name": "Mechanical Keyboard",     "price_cents": 7999,  "category": "Keyboard"},
    {"product_id": 103, "name": "USB-C Hub",               "price_cents": 4500,  "category": "Accessories"},
    {"product_id": 104, "name": "Laptop Stand",            "price_cents": 3499,  "category": "Accessories"},
    {"product_id": 105, "name": "Webcam 1080p",            "price_cents": 5999,  "category": "Camera"},
    {"product_id": 106, "name": "Noise-Cancel Headphones", "price_cents": 24900, "category": "Headphones"},
    {"product_id": 107, "name": "Desk Lamp",               "price_cents": 2999,  "category": "Accessories"},
    {"product_id": 108, "name": "Monitor 27in",            "price_cents": 19900, "category": "Monitor"},
]

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
DATA_DIR.mkdir(exist_ok=True)
OUTPUT_PATH = DATA_DIR / "products.jsonl"

if __name__ == "__main__":
    with open(OUTPUT_PATH, "w") as f:
        for p in PRODUCTS:
            f.write(json.dumps(p) + "\n")
    print(f"wrote {len(PRODUCTS)} products -> {OUTPUT_PATH}")
