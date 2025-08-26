# services/test_suite_service.py
import logging
import json
from datetime import datetime, timezone

from databricks import sql
from constants import WORKSPACE_HOST, DATABRICKS_TOKEN, CATALOG_NAME, DATABRICKS_SQL_HTTP_PATH, SCHEMA_NAME
from dao.lakehouse_dao import LakehouseDAO

logger = logging.getLogger(__name__)

class TestSuiteService:
    @staticmethod
    def get_test_suite_name_list():
        """
        Fetches a list of all active test suite names.
        """
        table_name = "niagara_catalog.idq.master_testsuite_definition_tbl_test"
        query = f"""
            SELECT testsuite_name
            FROM {table_name}
        """

        try:
            rows = LakehouseDAO.execute_query(query)
            test_suite_names = [row['testsuite_name'] for row in rows] if rows else []
            return {"status": "success", "data": test_suite_names}
            
        except Exception as e:
            print(f"Error fetching test suite names: {str(e)}")
            return {"status": "error", "data": [], "message": str(e)}
    
    @staticmethod
    def get_test_suite_rule_list():
        """
        Fetches a summary of all rule, grouped by asset (catalog, schema, table).
        """
        query = f"""
            SELECT rule_store_id, catalog_name, schema_name, table_name, column_name,
                    function_name, function_param, dq_dimensions_name
                FROM {CATALOG_NAME}.{SCHEMA_NAME}.trans_rule_store_tbl_test
                WHERE is_active = true
                ORDER BY catalog_name, schema_name, table_name
        """
        try:
            rows = LakehouseDAO.execute_query(query)
            # Final JSON hierarchy
            result = {}

            for row in rows:
                # Assuming row is a dictionary with column names as keys
                rule_store_id = row['rule_store_id']
                catalog = row['catalog_name']
                schema = row['schema_name']
                table = row['table_name']
                column = row['column_name']
                rule_type = row['function_name']
                params_str = row['function_param']
                dq_dim = row['dq_dimensions_name']
                
                # Parse params JSON if available
                try:
                    params = json.loads(params_str) if params_str else {}
                except Exception:
                    params = {}

                # Navigate hierarchy
                if catalog not in result:
                    result[catalog] = {}
                if schema not in result[catalog]:
                    result[catalog][schema] = {}
                if table not in result[catalog][schema]:
                    result[catalog][schema][table] = []

                # Append rule with actual values
                result[catalog][schema][table].append({
                    "rule_type": rule_type,
                    "column": column,
                    "params": params.get("kwargs", params),
                    "dq_dimension": dq_dim,
                    "rule_store_id": rule_store_id
                })

            return {"status": "success", "data": result}
            
        except Exception as e:
            logger.error(f"Error fetching all rule summary by asset: {str(e)}", exc_info=True)
            return {"status": "error", "message": f"Failed to fetch rule summary: {str(e)}"}
    
    # @staticmethod
    # def insert_data(table_name, data_list):
    #     """
    #     Preprocess or validate data here before insert.
    #     This method now expects a list of dictionaries, one for each row.
    #     """
    #     if not isinstance(data_list, list):
    #         raise TypeError("Expected 'data_list' to be a list of dictionaries for bulk insertion.")
            
    #     for data_row in data_list:
    #         if not isinstance(data_row, dict):
    #             raise TypeError(f"Expected each item in 'data_list' to be a dictionary, but got type: {type(data_row)} with value: {data_row}")
    #         LakehouseDAO.insert_row_dynamic(table_name, data_row) # Pass each dictionary (row)

    @staticmethod
    def create_testsuite(payload: dict):
        testsuite_name = payload.get("testsuite_name")
        scheduled_type = payload.get("scheduled_type")
        quartz_cron = payload.get("schedule_quartz_cron")
        is_active = payload.get("is_active", True)
        start_date = payload.get("schedule_start_date")
        end_date = payload.get("schedule_end_date")

        # ---- 1. Check duplicate ----
        query_check = """
            SELECT testsuite_id 
            FROM niagara_catalog.idq.master_testsuite_definition_tbl_test
            WHERE testsuite_name = ?
        """
        existing = LakehouseDAO.execute_query(query_check, (testsuite_name,))
        if existing:
            raise Exception(f"Test suite '{testsuite_name}' already exists.")

        # ---- 2. Build asset_list ----
        table_info = payload.get("table_info", {})
        asset_list = ",".join(table_info.keys()) if table_info else None

        # ---- 3. Insert into master_testsuite_definition_tbl ----
        insert_query = """
            INSERT INTO niagara_catalog.idq.master_testsuite_definition_tbl_test
            (testsuite_name, asset_list, scheduled_type, schedule_quartz_cron,
             schedule_description, is_active, schedule_start_date, schedule_end_date)
            VALUES (?, ?, ?, ?, NULL, ?, ?, ?)
        """
        LakehouseDAO.execute_query(
            insert_query,
            (testsuite_name, asset_list, scheduled_type, quartz_cron, is_active, start_date, end_date),
            fetch_results=False
        )

        # ---- 4. Fetch newly inserted testsuite_id ----
        get_id_query = """
            SELECT testsuite_id 
            FROM niagara_catalog.idq.master_testsuite_definition_tbl_test
            WHERE testsuite_name = ?
        """
        result = LakehouseDAO.execute_query(get_id_query, (testsuite_name,))
        if not result:
            raise Exception("Failed to retrieve testsuite_id after insert.")
        testsuite_id = result[0]["testsuite_id"]

        # ---- 5. Insert into master_testsuite_rule_map_tbl ----
        for table, details in table_info.items():
            rule_ids = details.get("rule_store_id", [])
            for rule_id in rule_ids:
                insert_map = """
                    INSERT INTO niagara_catalog.idq.master_testsuite_rule_map_tbl_test
                    (testsuite_id, rule_store_id)
                    VALUES (?, ?)
                """
                LakehouseDAO.execute_query(insert_map, (testsuite_id, rule_id), fetch_results=False)

        return testsuite_id
    

    @staticmethod
    def fetch_testsuite_definition_info(table: str):
        query = f"SELECT * FROM {table}"
        try:
            rows = LakehouseDAO.execute_query(query)
            return rows if rows else []   # always return list
        except Exception as e:
            logger.error(f"Error fetching table info: {str(e)}", exc_info=True)
            raise Exception(f"Failed to fetch table info: {str(e)}")