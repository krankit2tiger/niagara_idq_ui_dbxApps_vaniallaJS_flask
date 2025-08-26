import os
from dotenv import load_dotenv

load_dotenv()

WORKSPACE_HOST = os.getenv("WORKSPACE_HOST")
DATABRICKS_TOKEN = os.getenv("DATABRICKS_TOKEN")
CATALOG_NAME = os.getenv("CATALOG_NAME")
DATABRICKS_SQL_HTTP_PATH = os.getenv("DATABRICKS_SQL_HTTP_PATH")
SCHEMA_NAME= os.getenv("SCHEMA_NAME")
WAREHOUSE_ID= os.getenv("WAREHOUSE_ID")