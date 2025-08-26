# controllers/rule_master_controller.py

from flask import Blueprint, request, jsonify
from services.rule_master_service import fetch_rules_by_library

rule_master_bp = Blueprint("rule_master", __name__, url_prefix="/rule_master")

@rule_master_bp.route('/<library_name>', methods=['GET'])
def get_rules(library_name):
    try:
        rules = fetch_rules_by_library(library_name)
        rule_data = [rule.__dict__ for rule in rules]
        for rule in rule_data:
            rule['validation_params'] = [param.__dict__ for param in rule['validation_params']]
        return jsonify(rule_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
