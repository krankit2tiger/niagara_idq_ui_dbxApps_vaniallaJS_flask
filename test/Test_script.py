# Databricks notebook source
# MAGIC %pip install databricks-sql-connector

# COMMAND ----------

# MAGIC %restart_python

# COMMAND ----------

# import os
# import requests
# import databricks.sql
# from databricks.sql import OperationalError
# def view():
#     DATABRICKS_HOST="https://adb-4362033246952945.5.azuredatabricks.net/"
#     DATABRICKS_TOKEN= ""  # add exact token here
#     DATABRICKS_SQL_HTTP_PATH="/sql/1.0/warehouses/90fe77bd01f70e4d"
#     if not all([DATABRICKS_HOST, DATABRICKS_TOKEN, DATABRICKS_SQL_HTTP_PATH]):
#         return "<h3>❌ Missing SQL Connector environment variables</h3>", 500

#     try:
#         with databricks.sql.connect(
#             server_hostname=DATABRICKS_HOST,
#             http_path=DATABRICKS_SQL_HTTP_PATH,
#             access_token=DATABRICKS_TOKEN,
#             timeout=15
#         ) as conn:
#             cursor = conn.cursor()
#             query = """
#             SELECT 
#                 table_catalog as catalog_name,
#                 table_schema as schema_name,
#                 table_name
#             FROM niagara_catalog.information_schema.tables
#             ORDER BY table_catalog, table_schema, table_name
#             """
#             cursor.execute(query)
#             rows = cursor.fetchall()
#             cursor.close()

#             if not rows:
#                 return "<h3>No records found.</h3><a href='/'>Back</a>"

#             html = "<h3>📄 Records</h3><table border='1'><tr><th>ID</th><th>catalog_name</th></tr>"
#             for row in rows:
#                 html += f"<tr><td>{row[0]}</td><td>{row[1]}</td></tr>"
#             html += "</table><br><a href='/'>Back</a>"
#             return html

#     except OperationalError as e:
#         return f"<h3>❌ SQL Error</h3><pre>{str(e)}</pre>", 500
#     except Exception as e:
#         return f"<h3>❌ Unknown Error</h3><pre>{str(e)}</pre>", 500

# COMMAND ----------

# view()

# COMMAND ----------

import os
import requests
import databricks.sql
def new_view():
    WORKSPACE_HOST="https://adb-4362033246952945.5.azuredatabricks.net/"
    DATABRICKS_TOKEN= ""  # add exact token here
    DATABRICKS_SQL_HTTP_PATH="/sql/1.0/warehouses/90fe77bd01f70e4d"

    query = """
    SELECT 
        table_catalog as catalog_name,
        table_schema as schema_name,
        table_name
    FROM niagara_catalog.information_schema.tables
    ORDER BY table_catalog, table_schema, table_name
    """
    
    try:
        with databricks.sql.connect(
            server_hostname=WORKSPACE_HOST,
            http_path=DATABRICKS_SQL_HTTP_PATH,
            access_token=DATABRICKS_TOKEN,
            timeout=15  # Increased timeout for larger datasets
        ) as conn:
            with conn.cursor() as cursor:
                cursor.execute(query)
                rows=cursor.fetchall()
                return rows
    except Exception as e:
        raise Exception(f"Failed to fetch catalog structure: {str(e)}")
new_view()

# COMMAND ----------

