#controllers/ruleset_controller.py
from flask import Blueprint, render_template, jsonify, request
from services.lakehouse_service import LakehouseService
from services.delta_writer import write_to_delta
from datetime import datetime, timezone
import json
import traceback
from dao.lakehouse_dao import LakehouseDAO

ruleset_bp = Blueprint('manage_rulesets', __name__)

@ruleset_bp.route('/create_ruleset')
def home():
    return render_template("create_ruleset.html")

@ruleset_bp.route('/catalog_structure', methods=['GET'])
def get_full_structure():
    try:
        data = LakehouseService.get_catalog_structure()
        return jsonify({
            "status": "success",
            "data": data
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


@ruleset_bp.route('/get_rules', methods=['GET'])
def get_rules():
    try:
        rules = LakehouseService.fetch_rules_by_library()
        rule_data = []
        for rule in rules:
            rule_dict = rule.__dict__.copy() # Create a copy to modify without affecting original object's __dict__
            
            # Process validation_params specifically
            if 'validation_params' in rule_dict and isinstance(rule_dict['validation_params'], list):
                processed_params = []
                for param in rule_dict['validation_params']:
                    if hasattr(param, '__dict__'):
                        processed_params.append(param.__dict__)
                    else:
                        processed_params.append(param) # Assume it's already a dict, list, or primitive
                rule_dict['validation_params'] = processed_params
            else:
                rule_dict['validation_params'] = []

            rule_data.append(rule_dict)
        return jsonify(rule_data)
    except Exception as e:
        traceback.print_exc() # Added for debugging
        return jsonify({"error": str(e)}), 500
    

@ruleset_bp.route("/table_metadata", methods=["GET"])
def table_metadata():
    catalog = request.args.get("catalog")
    schema = request.args.get("schema")
    table = request.args.get("table")

    if not all([catalog, schema, table]):
        return jsonify({"error": "Missing required query parameters."}), 400

    try:
        metadata = LakehouseService.get_table_metadata(catalog, schema, table)  # Changed to use LakehouseService
        return jsonify({
            "status": "success",
            "data": metadata
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


@ruleset_bp.route('/add_rule_to_ruleset', methods=['POST'])
def add_rule_to_ruleset():
    try:
        incoming_payload = request.get_json()

        if not incoming_payload:
            return jsonify({
                "status": "error",
                "message": "Invalid JSON payload or missing 'rules' array."
            }), 400

        table_name_to_insert = "niagara_catalog.idq.trans_rule_store_tbl_test"

        data_for_db_insert = []
        # current_time_utc = datetime.now(timezone.utc).isoformat(timespec='milliseconds')
        created_by_user = "UI_User"

        raw_function_params = incoming_payload.get("function_params_raw", {})

        # Ensure raw_function_params is a dictionary before using it with json.dumps
        if not isinstance(raw_function_params, dict):
            # This should ideally not happen with the current JS, but as a safeguard
            # if raw_function_params somehow becomes a list or other non-dict type,
            # convert it to a string or an empty dict to prevent the 'keys' error.
            print(f"Warning: raw_function_params is not a dict. Type: {type(raw_function_params)}. Value: {raw_function_params}")
            raw_function_params = {}  # Fallback to empty dict to prevent error

        function_param_db_format = json.dumps({"kwargs": raw_function_params})

        # Handle is_active based on incoming payload
        is_active = True  # default value
        if "is_active" in incoming_payload:
            is_active = bool(incoming_payload["is_active"])

        data_for_db_insert.append({
            "catalog_name": incoming_payload.get("catalog_name"),
            "schema_name": incoming_payload.get("schema_name"),
            "table_name": incoming_payload.get("table_name"),
            "library_name": incoming_payload.get("library_name"),
            "column_name": incoming_payload.get("column_name"),
            "function_name": incoming_payload.get("function_name"),
            "function_param": function_param_db_format,
            "dq_dimensions_name": incoming_payload.get("dq_dimensions_name"),
            "is_active": is_active,
            "created_by": created_by_user
            # "created_date": current_time_utc,
            # "last_modified_date": current_time_utc
        })

        LakehouseService.insert_data(table_name_to_insert, data_for_db_insert)

        return jsonify({"status": "success", "message": f"Rule inserted successfully into `{table_name_to_insert}`"}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to save rule.",
            "detail": str(e)
        }), 500


@ruleset_bp.route('/upsert_rules', methods=['POST'])
def upsert_rules():
    try:
        payload = request.get_json()
        if not payload or "rules" not in payload:
            return jsonify({"status": "error", "message": "Invalid payload"}), 400
        affected_rows = LakehouseDAO.upsert_rules(payload)
        return jsonify({
            "status": "success",
            "message": f"Rules Configured Successfully",
            "rows_affected": affected_rows
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to save Rules.",
            "detail": str(e)
        }), 500

@ruleset_bp.route('/save_rulesets', methods=['POST'])
def save_rulesets():
    try:
        incoming_payload = request.get_json()

        if not incoming_payload or "rules" not in incoming_payload:
            return jsonify({
                "status": "error",
                "message": "Invalid JSON payload or missing 'rules' array."
            }), 400

        rules_to_process = incoming_payload.get("rules", [])

        if not rules_to_process:
            return jsonify({
                "status": "error",
                "message": "No rules provided to save."
            }), 400

        table_name_to_insert = "niagara_catalog.idq.trans_rule_store_tbl_test"

        data_for_db_insert = []
        # current_time_utc = datetime.now(timezone.utc).isoformat(timespec='milliseconds')
        created_by_user = "UI_User"

        for rule_data_from_js in rules_to_process:
            catalog_name = rule_data_from_js.get("catalog_name")
            schema_name = rule_data_from_js.get("schema_name")
            table_name = rule_data_from_js.get("table_name")
            library_name = rule_data_from_js.get("library_name")
            column_name = rule_data_from_js.get("column_name")
            function_name = rule_data_from_js.get("function_name")
            dq_dimensions_name = rule_data_from_js.get("dq_dimensions_name")

            raw_function_params = rule_data_from_js.get("function_params_raw", {})

            # Ensure raw_function_params is a dictionary before using it with json.dumps
            if not isinstance(raw_function_params, dict):
                # This should ideally not happen with the current JS, but as a safeguard
                # if raw_function_params somehow becomes a list or other non-dict type,
                # convert it to a string or an empty dict to prevent the 'keys' error.
                print(f"Warning: raw_function_params is not a dict. Type: {type(raw_function_params)}. Value: {raw_function_params}")
                raw_function_params = {} # Fallback to empty dict to prevent error

            function_param_db_format = json.dumps({"kwargs": raw_function_params})

            # ✅ dynamically take is_active from request (default True if missing)
            is_active_value = rule_data_from_js.get("is_active", True)


            data_for_db_insert.append({
                "catalog_name": catalog_name,
                "schema_name": schema_name,
                "table_name": table_name,
                "library_name": library_name,
                "column_name": column_name,
                "function_name": function_name,
                "function_param": function_param_db_format,
                "dq_dimensions_name": dq_dimensions_name,
                "is_active": is_active_value,
                "created_by": created_by_user
                # "created_date": current_time_utc,
                # "last_modified_date": current_time_utc
            })

        LakehouseService.insert_data(table_name_to_insert, data_for_db_insert)

        return jsonify({"status": "success", "message": f"Rules inserted successfully into `{table_name_to_insert}`"}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to save rules.",
            "detail": str(e)
        }), 500



# Endpoint to fetch all "rulesets" (grouped by asset)
@ruleset_bp.route('/get_all_rule_summary', methods=['GET'])
def get_all_rule():
    try:
        rule_summary = LakehouseService.fetch_all_rule_summary()
        return jsonify({
            "data": rule_summary
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "data": [],
            "error": "Failed to fetch rules from the server.",
            "detail": str(e)
        }), 500

# Endpoint to fetch all "rule" (grouped by asset)
@ruleset_bp.route('/get_rules_details', methods=['GET'])
def get_rule_details_by_table():
    catalog = request.args.get("catalog")
    schema = request.args.get("schema")
    table = request.args.get("table")
    try:
        rule_summary = LakehouseService.fetch_rule_details_by_table(catalog,schema,table)
        # **MODIFIED: Ensure the response is in the correct format for DataTables**
        return jsonify({
            "data": rule_summary
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to fetch all rule.",
            "detail": str(e)
        }), 500

# Endpoint: To update a single rule
@ruleset_bp.route('/update_rule_by_id/<int:rule_store_id>', methods=['PUT'])
def update_rule_by_id(rule_store_id):
    try:
        payload = request.get_json()
        if not payload or not payload.get('function_params_raw'):
            return jsonify({"status": "error", "message": "Invalid payload, missing function_params_raw."}), 400

        updated_params = payload['function_params_raw']
        
        # Assume a service method exists to perform the update
        LakehouseService.update_rule_by_id(rule_store_id, updated_params)
        
        return jsonify({"status": "success", "message": f"Rule {rule_store_id} updated successfully."}), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": f"Failed to update rule {rule_store_id}.",
            "detail": str(e)
        }), 500

# Endpoint to delete a "ruleset" (by asset identifier)
@ruleset_bp.route('/delete_rule_by_id/<int:rule_store_id>', methods=['DELETE'])
def delete_single_ruleset_rule(rule_store_id):
    
    try:
        LakehouseService.delete_single_rule_by_id(rule_store_id)
        return jsonify({
            "status": "success",
            "message": f"Rules for {rule_store_id} deleted successfully."
        }), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": f"Failed to delete rule for {rule_store_id} .",
            "detail": str(e)
        }), 500


# Endpoint: To delete multiple rules
@ruleset_bp.route('/delete_multiple_rules', methods=['POST'])
def delete_multiple_rules():
    try:
        payload = request.get_json()
        rule_store_ids = payload.get("rule_store_ids")

        if not rule_store_ids or not isinstance(rule_store_ids, list):
            return jsonify({"status": "error", "message": "Invalid payload, expected a list of rule_store_ids."}), 400

        deleted_count = LakehouseService.delete_multiple_rules(rule_store_ids)

        return jsonify({
            "status": "success",
            "message": f"{deleted_count} rules deleted successfully."
        }), 200
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to delete multiple rules.",
            "detail": str(e)
        }), 500

# Endpoint to fetch details of a single "ruleset" (by asset identifier)
@ruleset_bp.route('/detail', methods=['GET']) # Using query params
def get_ruleset_detail_by_asset():
    catalog = request.args.get("catalog")
    schema = request.args.get("schema")
    table = request.args.get("table")

    if not all([catalog, schema, table]):
        return jsonify({"error": "Missing required query parameters: catalog, schema, or table."}), 400

    try:
        ruleset_detail = LakehouseService.fetch_ruleset_detail_by_asset(catalog, schema, table)
        if ruleset_detail:
            return jsonify({
                "status": "success",
                "data": ruleset_detail
            })
        else:
            return jsonify({
                "status": "error",
                "message": f"Rule for {catalog}.{schema}.{table} not found or has no rules."
            }), 404
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": f"Failed to fetch rule details for {catalog}.{schema}.{table}.",
            "detail": str(e)
        }), 500

# Endpoint to fetch all "rulesets" (grouped by asset)
@ruleset_bp.route('/get_table_info', methods=['GET'])
def get_table_info():
    catalog = request.args.get("catalog")
    schema = request.args.get("schema")
    table = request.args.get("table")
    try:
        table_info = LakehouseService.fetch_table_info(catalog,schema,table)
        # **MODIFIED: Ensure the response is in the correct format for DataTables**
        return jsonify({
            "data": table_info
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to fetch all rules.",
            "detail": str(e)
        }), 500


# Check if a ruleset exists for a given table
@ruleset_bp.route('/check_ruleset_existence', methods=['GET'])
def check_ruleset_existence():
    catalog = request.args.get("catalog")
    schema = request.args.get("schema")
    table = request.args.get("table")

    if not all([catalog, schema, table]):
        return jsonify({"error": "Missing required query parameters: catalog, schema, or table."}), 400

    try:
        exists = LakehouseService.check_ruleset_existence(catalog, schema, table)
        return jsonify({
            "status": "success",
            "exists": exists
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to check rules existence.",
            "detail": str(e)
        }), 500
	