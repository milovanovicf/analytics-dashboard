import uuid
import json
import random
from datetime import datetime, timedelta, UTC
from pathlib import Path

# Repo-root/data/events.jsonl regardless of current working directory.
DATA_DIR = Path(__file__).resolve().parents[1] / "data"
DATA_DIR.mkdir(exist_ok=True)
OUTPUT_PATH = DATA_DIR / "events.jsonl"

FUNNEL_PATH = [
    "signup",
    "session_start",
    "product_view",
    "add_to_cart",
    "begin_checkout",
    "purchase"
]

TRANSITIONS = {
      "session_start":  [("product_view", 1.0)],
      "product_view":   [("add_to_cart", 0.3), ("product_view", 0.3), ("exit", 0.4)],
      "add_to_cart":    [("begin_checkout", 0.35), ("product_view", 0.35), ("exit", 0.3)],
      "begin_checkout": [("purchase", 0.6), ("exit", 0.4)],
      "purchase":       [("exit", 1.0)],
  }

PRODUCTS = [
    {"product_id": 101, "name": "Wireless Mouse",      "price_cents": 1999, "category": "Mouse"},
    {"product_id": 102, "name": "Mechanical Keyboard", "price_cents": 7999, "category": "Keyboard"},
    {"product_id": 103, "name": "USB-C Hub",           "price_cents": 4500, "category": "Accessories"},
    {"product_id": 104, "name": "Laptop Stand",        "price_cents": 3499, "category": "Accessories"},
    {"product_id": 105, "name": "Webcam 1080p",        "price_cents": 5999, "category": "Camera"},
    {"product_id": 106, "name": "Noise-Cancel Headphones", "price_cents": 24900, "category": "Headphones"},
    {"product_id": 107, "name": "Desk Lamp",           "price_cents": 2999, "category": "Accessories"},
    {"product_id": 108, "name": "Monitor 27in",        "price_cents": 19900, "category": "Monitor"},
]

COUNTRIES = ["RS","DE","US","FR","GB"]
DEVICES = ["mobile","desktop","tablet"]
NUM_USERS = 10000

def make_event(user_id, session_id, timestamp, event_type, country, device_type, properties):
    return {
            "event_id": str(uuid.uuid4()),
            "session_id": session_id,
            "user_id": user_id,
            "event_type": event_type,
            "country": country,
            "device_type": device_type,
            "properties": properties,
            "timestamp": timestamp
        }

def next_state(state):
    options = TRANSITIONS[state]
    states = [s for s, w in options]
    weights = [w for s, w in options]
    return random.choices(states, weights=weights)[0]

def build_props(state, ctx):
    if state == 'product_view':
        product = random.choice(PRODUCTS)
        ctx["last_viewed"] = product
        return {"product_id": product["product_id"]}

    if state == 'add_to_cart':
        product = ctx["last_viewed"]
        qty = random.randint(1, 3)
        ctx["cart"].append({**product, "qty": qty})
        return {
            "product_id": product["product_id"],
            "qty": qty,
            "price_cents": product["price_cents"]
        }         
    
    if state == 'begin_checkout':
        total = sum(p['price_cents'] * p["qty"] for p in ctx["cart"])
        return {"cart_value_cents": total}
    
    if state == 'purchase':
        total = sum(p['price_cents'] * p["qty"] for p in ctx["cart"])
        return {
            'order_id': str(uuid.uuid4()), 
            "amount_cents": total, 
            'items': [
                {
                    "product_id": p["product_id"],
                    "qty": p["qty"], 
                    "price_cents": p["price_cents"]
                }
                 for p in ctx["cart"]
            ]
        }
    
    if state == 'signup':
        return {"signup_method": "Google"}
    
    return {}

def generate_journey(user_id):
    session_id = str(uuid.uuid4())
    country = random.choice(COUNTRIES)
    device = random.choice(DEVICES)
    base = datetime.now(UTC) - timedelta(days=random.randint(0,55))
    events = []
    base += timedelta(seconds=random.randint(5,120))
    events.append(make_event(user_id, session_id, base.isoformat(), "signup", country, device, {"signup_method": "Google"}))

    ctx = {"cart": [], "last_viewed": None}
    state = "session_start"
    while state != "exit":
        base += timedelta(seconds=random.randint(5,120))
        events.append(make_event(user_id, session_id, base.isoformat(), state, country, device, build_props(state, ctx)))
        state = next_state(state)

    return events



all_events = []
for i in range(NUM_USERS):
    all_events.extend(generate_journey(str(uuid.uuid4())))

all_events.sort(key=lambda e: e["timestamp"])

with open(OUTPUT_PATH, "w") as f:
    for e in all_events:
        f.write(json.dumps(e) + "\n")

print(f"wrote {len(all_events)} events -> {OUTPUT_PATH}")