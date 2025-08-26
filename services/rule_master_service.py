# services/rule_master_service.py

import databricks.sql
from databricks.sql import OperationalError
from models.rule_master_model import ValidationRule, ValidationParameter
from constants import WORKSPACE_HOST, DATABRICKS_TOKEN, CATALOG_NAME, DATABRICKS_SQL_HTTP_PATH, SCHEMA_NAME

def fetch_rules_by_library(library_name: str) -> list[ValidationRule]:
    try:
        with databricks.sql.connect(
            server_hostname=WORKSPACE_HOST,
            http_path=DATABRICKS_SQL_HTTP_PATH,
            access_token=DATABRICKS_TOKEN,
            timeout=15
        ) as conn:
            cursor = conn.cursor()
            cursor.execute(f"""
                SELECT tvr.validation_id, tvr.validation_library_name, tvr.validation_name, tvr.validation_desc, 
                       tvr.validation_type, tvr.validation_metrics, tvrp.parameter_index, tvrp.parameter_name, 
                       tvrp.parameter_label_name, tvrp.parameter_desc, tvrp.is_mandatory, tvrp.parameter_data_type, 
                       tvrp.allowed_values, tvrp.default_value 
                FROM {CATALOG_NAME}.{SCHEMA_NAME}.master_validation_rules_tbl tvr 
                INNER JOIN {CATALOG_NAME}.{SCHEMA_NAME}.master_validation_parameters_tbl tvrp 
                ON tvr.validation_id = tvrp.validation_id 
                WHERE tvr.is_active = 1 AND tvrp.is_active = 1 
                AND tvr.validation_library_name = '{library_name}'
                ORDER BY tvr.validation_id, tvrp.parameter_index ASC
            """)
            rows = cursor.fetchall()
            cursor.close()

            rule_map = {}
            for row in rows:
                rule_id = row[0]
                if rule_id not in rule_map:
                    rule_map[rule_id] = {
                        "rule": ValidationRule(
                            validation_id=row[0],
                            validation_library_name=row[1],
                            validation_name=row[2],
                            validation_desc=row[3],
                            validation_type=row[4],
                            validation_metrics=row[5],
                            validation_params=[]
                        )
                    }

                param = ValidationParameter(
                    param_index=row[6],
                    param_name=row[7],
                    param_label_name=row[8],
                    param_description=row[9],
                    param_required=row[10],
                    datatype=row[11],
                    allowed_values=row[12],
                    default_value=row[13]
                )

                rule_map[rule_id]["rule"].validation_params.append(param)

            return [entry["rule"] for entry in rule_map.values()]

    except OperationalError as e:
        raise OperationalError(f"SQL Error: {str(e)}")
    except Exception as e:
        raise Exception(f"Unknown Error: {str(e)}")
