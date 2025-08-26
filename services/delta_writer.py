#services/delta_writer.py
import os
import json
from databricks import sql
from constants import WORKSPACE_HOST, DATABRICKS_TOKEN, CATALOG_NAME, DATABRICKS_SQL_HTTP_PATH, SCHEMA_NAME

def write_to_delta(data: dict):
    # Databricks connection
    # DATABRICKS_TOKEN = os.getenv("DATABRICKS_TOKEN")
    # HTTP_PATH = os.getenv("DATABRICKS_SQL_HTTP_PATH")

    table = f"{CATALOG_NAME}.{SCHEMA_NAME}.trans_rule_store_tbl"

    if not all([WORKSPACE_HOST, DATABRICKS_TOKEN, DATABRICKS_SQL_HTTP_PATH]):
        raise ValueError("Databricks connection details are missing.")

    # Prepare data
    row = (
        data.get("source_name"),
        data.get("table_name"),
        data.get("expectation_suite_name"),
        data.get("library_name"),
        data.get("tags"),
        json.dumps(data.get("expectations", []))  # JSON string
    )

    # Insert into Delta table
    try:
        with sql.connect(
            server_hostname=WORKSPACE_HOST,
            http_path=DATABRICKS_SQL_HTTP_PATH,
            access_token=DATABRICKS_TOKEN
        ) as connection:
            cursor = connection.cursor()
            cursor.execute(f"""
                INSERT INTO {table} (
                    source_name,
                    table_name,
                    expectation_suite_name,
                    library_name,
                    business_tags,
                    expectations
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, row)
            cursor.close()
    except Exception as e:
        raise Exception(f"Error inserting into Delta table: {e}")
