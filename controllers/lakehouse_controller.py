# controllers/lakehouse_controller.py
from flask import Blueprint, request, jsonify
from services.lakehouse_service import LakehouseService
from databricks import sql

lakehouse_bp = Blueprint("lakehouse", __name__)

from constants import WORKSPACE_HOST, DATABRICKS_TOKEN, CATALOG_NAME,DATABRICKS_SQL_HTTP_PATH

def get_databricks_connection():
    """Helper function to create Databricks SQL connection"""
    connection = sql.connect(
        server_hostname=WORKSPACE_HOST,
        http_path=DATABRICKS_SQL_HTTP_PATH,
        access_token=DATABRICKS_TOKEN
    )
    return connection

@lakehouse_bp.route("/catalogs/<catalog>/schemas", methods=["GET"])
def get_schemas(catalog):
    try:
        schemas = LakehouseService.get_schemas_by_catalog(catalog)
        return jsonify(schemas)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@lakehouse_bp.route("/catalogs/<catalog>/schemas/<schema>/tables", methods=["GET"])
def get_tables_by_schema(catalog, schema):
    try:
        tables = LakehouseService.get_tables_by_schema(catalog, schema)
        return jsonify(tables)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@lakehouse_bp.route("/tables/details", methods=["GET"])
def get_table_details():
    table_name = request.args.get("table_name")
    try:
        details = LakehouseService.get_table_details(table_name)
        return jsonify(details)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@lakehouse_bp.route("/tables/<catalog>/<schema>/<table>/columns", methods=["GET"])
def get_column_details(catalog, schema, table):
    try:
        columns = LakehouseService.get_column_details(catalog, schema, table)
        return jsonify(columns)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@lakehouse_bp.route('/execute-query', methods=['POST'])
def execute_query():
    try:
        data = request.get_json()
        query = data.get('query')
        
        if not query:
            return jsonify({'error': 'No query provided'}), 400
            
        if not query.strip().lower().startswith('select'):
            return jsonify({'error': 'Only SELECT queries are allowed'}), 400

        conn = get_databricks_connection()
        cursor = conn.cursor()
        cursor.execute(query)
        result = cursor.fetchall()
        
        # Convert result to list of dicts for JSON serialization
        columns = [column[0] for column in cursor.description]
        formatted_result = [dict(zip(columns, row)) for row in result]
        
        cursor.close()
        conn.close()
        
        return jsonify({
            'status': 'success',
            'data': formatted_result
        })
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'error': str(e)
        }), 500
