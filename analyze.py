# admin/analyze.py
import pandas as pd
import psycopg2
import json
import random

# ------------------------
# Connect to PostgreSQL
# ------------------------
conn = psycopg2.connect(
    user="postgres",
    password="lamplead@1",
    host="localhost",
    port="4000",
    database="urban_report"
)

# Read waste reports table
df = pd.read_sql("SELECT location, waste_type, created_at FROM waste_reports", conn)
conn.close()

# ------------------------
# If empty table, return placeholder
# ------------------------
if df.empty:
    print(json.dumps({
        "forecast": [{"location": "No data", "count": 0, "predicted": 0}],
        "highVolume": [{"location": "No data", "count": 0, "predicted": 0}],
        "allocations": [{"location": "No data", "assigned_worker": "N/A"}]
    }))
    exit()

# ------------------------
# Forecast calculation
# ------------------------
# Count current waste reports per location
forecast = (
    df.groupby("location")
    .size()
    .reset_index(name="count")
)

# Add simple predicted trend (e.g., +15% growth)
forecast['predicted'] = forecast['count'] * 1.15

# Convert to list of dicts for JSON
forecast_list = forecast.to_dict(orient='records')

# ------------------------
# High-volume locations (top 5)
# ------------------------
highVolume = forecast.sort_values(by='count', ascending=False).head(5)
high_list = highVolume.to_dict(orient='records')

# ------------------------
# Allocate workers randomly
# ------------------------
workers = ["Arun", "Divya", "Kumar", "Latha", "Ravi"]
allocations = [
    {"location": h["location"], "assigned_worker": random.choice(workers)}
    for h in high_list
]

# ------------------------
# Output JSON to Node.js
# ------------------------
data = {
    "forecast": forecast_list,
    "highVolume": high_list,
    "allocations": allocations
}

print(json.dumps(data))

""""# admin/analyze.py
import json

# Hardcoded test data to populate dashboard
data = {
    "forecast": [{"location": "abc block", "count": 3, "predicted": 3.45}],
    "highVolume": [{"location": "abc block", "count": 3, "predicted": 3.45}],
    "allocations": [{"location": "abc block", "assigned_worker": "Divya"}]
}

print(json.dumps(data))"""
