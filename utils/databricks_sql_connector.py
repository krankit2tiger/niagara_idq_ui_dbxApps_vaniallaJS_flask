# utils/databricks_sql_connector.py
from databricks import sql
from constants import WORKSPACE_HOST, DATABRICKS_TOKEN, CATALOG_NAME,DATABRICKS_SQL_HTTP_PATH

class DatabricksConnector:
    @staticmethod
    def get_connection():
        try:
            return sql.connect(
                server_hostname=WORKSPACE_HOST,
                http_path=DATABRICKS_SQL_HTTP_PATH,
                access_token=DATABRICKS_TOKEN
            )
        except Exception as e:
            print(f"Error connecting to Databricks SQL: {e}")
            return None
