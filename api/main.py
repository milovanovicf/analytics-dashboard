from fastapi import FastAPI, Query
from google.cloud import bigquery
from fastapi.middleware.cors import CORSMiddleware

PROJECT = "busines-analyzier"
LOCATION = "EU"

app = FastAPI(title="Analytics API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
client = bigquery.Client(project=PROJECT)

def run(sql: str, params: list | None = None):
    cfg = bigquery.QueryJobConfig(query_parameters=params or [])
    rows = client.query(sql, job_config=cfg, location=LOCATION).result()
    return [dict(r) for r in rows]   # dates -> ISO strings automatically in JSON

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get(
    "/metrics/daily-active-users",
    summary="Get daily active users",
    description="Number of distinct active users per day, ordered by date.",
    tags=["Engagement"],
    response_description="One row per day with the active-user count.")
def daily_active_users():
    return run("SELECT * FROM `busines-analyzier.metrics.daily_active_users` ORDER BY date")

@app.get(
    "/metrics/revenue-by-country",
    summary="Get revenue by country",
    description="Total revenue aggregated per country, highest first.",
    tags=["Revenue"],
    response_description="Countries ranked by total revenue.",
)
def revenue_by_country():
    return run("SELECT * FROM `busines-analyzier.metrics.revenue_by_country` ORDER BY total_revenue DESC")

@app.get(
    "/metrics/revenue-by-product",
    summary="Get revenue by product",
    description="Total revenue and quantity sold per product, highest revenue first.",
    tags=["Revenue"],
    response_description="Top products by revenue, limited by the `limit` parameter.",
)
def revenue_by_product():
    return run("SELECT * FROM `busines-analyzier.metrics.revenue_by_product` ORDER BY total_revenue DESC")

@app.get(
    "/metrics/funnel",
    summary="Get conversion funnel",
    description="Users remaining at each funnel step (view → cart → checkout → purchase), ordered by step.",
    tags=["Funnel"],
    response_description="Funnel steps in order with user counts.",)
def funnel():
    return run("SELECT * FROM `busines-analyzier.metrics.funnel` ORDER BY step_order")

@app.get(
    "/metrics/daily-revenue",
    summary="Get daily revenue metrics",
    description="""
    Returns daily **revenue**, **number of orders**, and **average order value**.

    Optional query parameters:
    - **start** — earliest date to include (YYYY-MM-DD)
    - **end** — latest date to include (YYYY-MM-DD)
    """,
    tags=["Revenue"],
    response_description="A list of daily revenue rows, ordered by date.",
)
def daily_revenue(
    start: str | None = Query(None, description="YYYY-MM-DD"),
    end: str | None = Query(None, description="YYYY-MM-DD"),
):
    sql = "SELECT * FROM `busines-analyzier.metrics.dailty_revenue` WHERE 1=1"
    params = []
    if start:
        sql += " AND date >= @start"
        params.append(bigquery.ScalarQueryParameter("start", "DATE", start))
    if end:
        sql += " AND date <= @end"
        params.append(bigquery.ScalarQueryParameter("end", "DATE", end))
    sql += " ORDER BY date"
    return run(sql, params)