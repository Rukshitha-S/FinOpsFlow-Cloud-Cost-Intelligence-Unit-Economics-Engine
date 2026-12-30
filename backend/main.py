
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import duckdb
from pathlib import Path

app = FastAPI(
    title="FinOpsFlow API",
    description="Cloud Cost Intelligence and Unit Economics API",
    version="1.0.0"
)

# React frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# DuckDB database path
BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "FinOps_Datasets" / "finopsflow.duckdb"


def get_connection():
    return duckdb.connect(str(DB_PATH), read_only=True)


@app.get("/")
def home():
    return {
        "message": "Welcome to FinOpsFlow API",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "database_exists": DB_PATH.exists()
    }


@app.get("/api/kpis")
def get_kpis():
    con = get_connection()

    try:
        result = con.execute("""
            SELECT
                (SELECT SUM(total_cloud_cost)
                 FROM main.int_daily_cloud_cost),
                SUM(daily_active_users),
                SUM(api_calls),
                AVG(cost_per_tier_active_user)
            FROM main.int_daily_unit_economics
        """).fetchone()

        return {
            "total_cloud_cost": round(result[0] or 0, 2),
            "tier_active_user_days": result[1] or 0,
            "total_api_calls": result[2] or 0,
            "average_cost_per_tier_active_user": round(result[3] or 0, 6)
        }

    finally:
        con.close()


@app.get("/api/cloud-costs")
def get_cloud_costs():
    con = get_connection()

    try:
        rows = con.execute("""
            SELECT
                billing_date,
                SUM(aws_cost),
                SUM(azure_cost),
                SUM(gcp_cost),
                SUM(total_cloud_cost)
            FROM main.int_daily_cloud_cost
            GROUP BY billing_date
            ORDER BY billing_date
        """).fetchall()

        return [
            {
                "date": str(row[0]),
                "aws": round(row[1] or 0, 2),
                "azure": round(row[2] or 0, 2),
                "gcp": round(row[3] or 0, 2),
                "total": round(row[4] or 0, 2)
            }
            for row in rows
        ]
    finally:
        con.close()


@app.get("/api/unit-economics")
def get_unit_economics():
    con = get_connection()

    try:
        rows = con.execute("""
            SELECT
                business_unit,
                user_tier,
                SUM(daily_active_users),
                SUM(api_calls),
                SUM(allocated_cloud_cost),
                AVG(cost_per_tier_active_user)
            FROM main.int_daily_unit_economics
            GROUP BY business_unit, user_tier
            ORDER BY business_unit, user_tier
        """).fetchall()

        return [
            {
                "business_unit": row[0],
                "user_tier": row[1],
                "tier_active_user_days": row[2] or 0,
                "api_calls": row[3] or 0,
                "allocated_cloud_cost": round(row[4] or 0, 2),
                "average_cost_per_active_user": round(row[5] or 0, 6)
            }
            for row in rows
        ]
    finally:
        con.close()
