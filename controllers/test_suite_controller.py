# controllers/test_suite_controller.py
from flask import Blueprint, render_template, jsonify, request
from services.test_suite_service import TestSuiteService

test_suite_bp = Blueprint('test_suite_configuration', __name__)

@test_suite_bp.route('/get_test_suite_names', methods=['GET'])
def get_test_suite_names():
    try:
        result = TestSuiteService.get_test_suite_name_list()
        
        # If the service returns an error, pass it through
        if result["status"] == "error":
            return jsonify({
                "status": "error",
                "message": result.get("message", "Unknown error")
            }), 500
        
        # Return just the data array
        return jsonify({
            "status": "success",
            "data": result["data"]  # This should be the array of names
        })
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

@test_suite_bp.route('/get_test_suite_rules', methods=['GET'])
def get_test_suite_rules():
    try:
        result = TestSuiteService.get_test_suite_rule_list()
        
        # Since get_test_suite_rule_list now returns {"status": "success", "data": {...}}
        # Check if the service returned an error
        if result["status"] == "error":
            return jsonify({
                "status": "error",
                "message": result.get("message", "Unknown error")
            }), 500
        
        # Return the successful response
        return jsonify({
            "status": "success",
            "data": result["data"]  # Extract the actual rules data
        })
        
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


@test_suite_bp.route('/save_test_suite', methods=['POST'])
def save_rulesets():
    try:
        payload = request.get_json()
        if not payload or "testsuite_name" not in payload:
            return jsonify({"status": "error", "message": "Invalid payload"}), 400

        TestSuiteService.create_testsuite(payload)

        return jsonify({"status": "success", "message": "Test suite created successfully"}), 201

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400


@test_suite_bp.route('/get_testsuite_definition_info', methods=['GET'])
def get_testsuite_definition_info():
    table = "niagara_catalog.idq.master_testsuite_definition_tbl_test"
    try:
        table_info = TestSuiteService.fetch_testsuite_definition_info(table)
        # Add the "status" and "message" fields for consistency
        return jsonify({
            "status": "success",  # <-- Add this line
            "message": "Test suite definitions fetched successfully.", # <-- Add this line
            "data": table_info
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": "Failed to fetch all rulesets.",
            "detail": str(e)
        }), 500

# @test_suite_bp.route('/get_testsuite_definition_info', methods=['GET'])
# def get_testsuite_definition_info():
#     table = "niagara_catalog.idq.master_testsuite_definition_tbl_test"
#     try:
#         table_info = TestSuiteService.fetch_testsuite_definition_info(table)
#         return jsonify({"data": table_info})   # DataTables expects { "data": [...] }
#     except Exception as e:
#         traceback.print_exc()
#         return jsonify({
#             "status": "error",
#             "message": "Failed to fetch all rulesets.",
#             "detail": str(e)
#         }), 500