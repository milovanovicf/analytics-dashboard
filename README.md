# Analytics Platform – Data Pipeline Design
## Project Goal

The purpose of this project is not to build another CRUD application, but to understand how modern analytics and data engineering systems work from end to end.

The project simulates how a SaaS company collects user events, stores them in a data warehouse, transforms raw data into business models, and exposes analytics through an API and dashboard.

The complete pipeline looks like this:
```
Python Event Generator  
        ↓  
events.jsonl  
        ↓  
Python Loader  
        ↓  
BigQuery (events_raw)  
        ↓  
SQL Transformations  
        ↓  
Business Models  
        ↓  
Analytics Tables  
        ↓  
FastAPI  
        ↓  
Next.js Dashboard
```

## Tech Stack

- **Python** — event generation and BigQuery loaders
- **BigQuery** — data warehouse
- **SQL** — staging + metrics transformations
- **FastAPI** — analytics API over the metrics tables
- **Next.js** — dashboard (App Router)
- **TypeScript** — dashboard language
- **TailwindCSS** — styling (with shadcn/ui + Recharts)
- **Google Cloud** — hosting BigQuery / auth (ADC)

## Project Structure

```
analytics-project/
├── generator/      # synthetic event + product generators (Python)
│   ├── generate_events.py
│   └── generate_products.py
├── loader/         # load generated data into BigQuery
│   ├── load_events_to_bq.py
│   └── load_products_to_bq.py
├── data/           # generated JSONL (events.jsonl is gitignored, regenerate it)
├── sql/
│   ├── staging/    # stg_events, stg_order_items
│   └── metrics/    # daily_active_users, funnel, revenue_by_*, user_funnel_steps
├── api/            # FastAPI service (main.py, requirements.txt)
├── dashboard/      # Next.js + TypeScript + Tailwind + shadcn/ui + Recharts
└── README.md
```

## How to Run

Prerequisites: Python 3.12+, Node 18+, and Google Cloud auth for the
`busines-analyzier` project:

```bash
gcloud auth application-default login   # personal account with BigQuery access
```

**1. Generate events**

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r api/requirements.txt
python generator/generate_products.py
python generator/generate_events.py        # writes data/events.jsonl
```

**2. Load into BigQuery**

```bash
python loader/load_products_to_bq.py
python loader/load_events_to_bq.py
```

**3. Run SQL transformations** (staging first, then metrics), e.g.:

```bash
bq query --use_legacy_sql=false --location=EU < sql/staging/create_stg_events.sql
bq query --use_legacy_sql=false --location=EU < sql/staging/create_stg_order_items.sql
# then everything in sql/metrics/
```

**4. Start FastAPI**

```bash
fastapi dev api/main.py       # http://localhost:8000  (docs at /docs)
```

**5. Start Next.js**

```bash
cd dashboard
npm install
npm run dev                   # http://localhost:3000 -> /dashboard
```

The dashboard reads the API base URL from `dashboard/.env.local`
(`NEXT_PUBLIC_API_BASE_URL`, defaults to `http://localhost:8000`).

### Step 1 – Designing the Event Model

Before writing any code, the first step was deciding what data should exist.

Instead of thinking about database tables, I started by thinking about user behavior.

A typical customer journey inside an e-commerce application looks like this:
```
Signup  
    ↓  
Session Start  
    ↓  
Product View  
    ↓  
Add to Cart  
    ↓  
Begin Checkout  
    ↓  
Purchase  
```
Each action becomes an event.

Every event shares a common schema:
```
event_id  
user_id  
session_id
event_type
timestamp
country
device_type
properties
```
The important design decision was introducing the properties field.

Instead of creating hundreds of nullable columns like
```
page
product_id
order_id
amount
cart_value
signup_method
...
```
all event-specific information is stored inside a JSON object.

Examples:
```
Signup
{
  "signup_method": "Google"
}
Product View
{
  "product_id": 101
}
Purchase
{
  "order_id": "...",
  "amount_cents": 35997,
  "items": [
    {
      "product_id": 101,
      "qty": 2,
      "price_cents": 1999
    },
    {
      "product_id": 108,
      "qty": 1,
      "price_cents": 19900
    }
  ]
}
```
This approach mirrors how analytics platforms like Segment, Mixpanel, Amplitude and many internal event systems represent events.

### Step 2 – Building a Realistic Event Generator

Instead of generating completely random events, I wanted to simulate realistic user behavior.

Every user follows a probabilistic funnel.

Example:
```
Session Start
        ↓
Product View
     ↙      ↘
Exit      Add to Cart
              ↓
       Begin Checkout
          ↙        ↘
      Exit      Purchase
```
Transitions are controlled with probabilities.

Example:
```
30% continue to Add to Cart
30% continue browsing
40% leave
```
This creates much more realistic analytics data than simply generating random events.

### Step 3 – Maintaining User Context

A realistic analytics generator needs state.

During generation each user maintains a context object.

Example:
```
Current Session

Last Viewed Product

Shopping Cart

When a product is viewed:

last_viewed = product

When Add to Cart happens:

cart.append(product)

When Purchase occurs:

order_total = Σ(price × quantity)
```

The purchase event contains both:
`order total` and `all purchased items`

This allows later analytics like:
```
Revenue by Product
Units Sold
Average Order Value
```
### Step 4 – Loading Raw Events

Generated events are exported as newline-delimited JSON.

`data/events.jsonl`

A Python loader uploads this file directly into BigQuery.

The raw table intentionally contains almost no business logic.

`events_raw`
```
event_id
user_id
session_id
event_type
timestamp
country
device_type
properties (JSON)
```
This simulates the role of tools like Airbyte.

Their job is simply:

Move data from A to B.

Not to transform it.

### Step 5 – Staging Layer

Instead of querying JSON every time, the next step creates a staging table.
```
events_raw
        ↓
stg_events
```
The purpose of this layer is:

extract JSON fields
cast correct data types
standardize values
clean data

Examples:
```
product_id
order_id
amount_cents
qty
signup_method
```
This avoids repeating JSON extraction logic in every future query.

### Step 6 – Business Models

After cleaning the data, separate business entities are created.

Users:
```
Grain:

1 row = 1 user

Source:

signup events

Contains:

user_id
signup_method
country
```
Sessions:
```
Grain:

1 row = 1 session

Source:

session_start events

Contains:

session_id
user_id
device_type
country
started_at
```
Purchases:
```
Grain:

1 row = 1 purchase

Source:

purchase events

Contains:

order_id
user_id
amount_cents
purchased_at
```
Products:
- Products are generated separately because product information is master data, not user events.
```
product_id
name
category
price_cents
```
This table is later joined with purchases.

Order Items:
```

Purchase events contain multiple products.

Those are flattened into:

stg_order_items

Grain:

1 row = 1 purchased product
```
This enables product-level analytics.

### Step 7 – Analytics Models

Instead of querying raw events every time, analytics tables are precomputed.

Examples:

Daily Revenue:
```
Grain:

1 row = 1 day

Contains:

total revenue
order count
average order value
```
Daily Active Users:
```
Grain:

1 row = 1 day

Contains:

active users
```
Revenue by Product:
```
Uses

order_items
JOIN
products

Returns:

product name
units sold
revenue
```
Revenue by Country:

Groups purchases by country.

Funnel:
```
Shows user progression.

Example:

Signup              10,000
Session Start        9,200
Product View         6,400
Add to Cart          2,100
Checkout               950
Purchase               610
```

This makes it easy to identify where users drop off.

### Step 8 – Analytics API

Instead of exposing CRUD endpoints like:

`GET /users`  
`GET /purchases`

the API exposes business metrics.

Examples:

`GET /metrics/daily-revenue`

`GET /metrics/daily-active-users`

`GET /metrics/revenue-by-product`

`GET /metrics/revenue-by-country`

`GET /metrics/funnel`

The API performs almost no calculations.

It simply queries precomputed analytics tables.

### Step 9 – Dashboard

The frontend focuses only on visualization.

Example KPI cards:
```
Total Revenue
Daily Active Users
Conversion Rate
Average Order Value
```
Charts:
```
Revenue Trend
Daily Active Users
Funnel
Revenue by Product
Revenue by Country
```
#### Key Design Principles Learned:
1. Events first, tables second

Instead of designing database tables first, start by modeling how users interact with the application.

2. Raw data should stay raw

Raw ingestion should preserve original events.

Business logic belongs in transformation layers.

3. Every table has a grain

Before creating any table, define what one row represents.

Examples:
```
events_raw      → 1 row = 1 event

users           → 1 row = 1 user

sessions        → 1 row = 1 session

purchases       → 1 row = 1 purchase

order_items     → 1 row = 1 purchased product

daily_revenue   → 1 row = 1 day
```
4. Separate facts from dimensions

Dimensions describe entities.

Examples:
```
Users

Products
```
Facts describe business events.

Examples:
```
Purchases

Order Items
```
5. Build metrics before building APIs

Instead of calculating metrics inside the backend, compute them inside the data warehouse.

The API becomes a thin layer that serves already prepared business metrics.

Final Outcome

This project simulates a simplified but realistic analytics platform similar to what modern companies build using tools such as BigQuery, Dataform, Airbyte, dbt, FastAPI, and BI dashboards.

More importantly, it demonstrates an understanding of the complete analytics lifecycle:

`User Behavior → Events → Raw Data → Staging → Business Models → Analytics Models → API → Dashboard`

That architectural thinking is the primary goal of the project and the mindset used by analytics engineering and data engineering teams.

## Future Improvements

- Replace manual SQL execution with Dataform
- Use Airbyte to ingest external sources
- Add scheduled pipelines
- Add authentication
- Deploy API to Cloud Run
- Deploy dashboard to Vercel
- Add automated tests
- Implement CI/CD