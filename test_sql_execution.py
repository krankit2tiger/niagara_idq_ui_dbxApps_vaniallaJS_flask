import pandas as pd
from databricks import sql
import os
from dotenv import load_dotenv
load_dotenv()  # This loads the .env file
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

logger.info("This is an info message")


with sql.connect(server_hostname = os.getenv("WORKSPACE_HOST"),
                 http_path       = os.getenv("DATABRICKS_SQL_HTTP_PATH"),
                 access_token    = os.getenv("DATABRICKS_TOKEN")) as connection:

    with connection.cursor() as cursor:
        cursor.execute("select * from niagara_catalog.idq.master_testsuite_definition_tbl_test ")
        logger.info("Row deleted successfully")
        rows = cursor.fetchall()

        # ✅ Get column names from the cursor
        column_names = [desc[0] for desc in cursor.description]

        # ✅ Convert to pandas DataFrame
        df = pd.DataFrame(rows, columns=column_names)
        print(df.head(15))  # Show first 15 rows