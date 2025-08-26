# app.py
import os
import sys
from flask import Flask, render_template, request, jsonify # Ensure all are imported

# Add the current directory to sys.path for module imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Load environment variables (e.g., from .env file for production)
from dotenv import load_dotenv
load_dotenv()

from controllers.ruleset_controller import ruleset_bp
from controllers.test_suite_controller import test_suite_bp

app = Flask(__name__, template_folder='templates', static_folder='static')
app.register_blueprint(ruleset_bp, url_prefix='/manage_rulesets')
app.register_blueprint(test_suite_bp, url_prefix='/test_suite_configuration')
# --- Frontend Routes ---

@app.route('/')
def index_page():
    return render_template('index.html')

@app.route('/manage_rulesets')
def ruleset_management_page():
    """Renders the single page for creating and managing rulesets."""
    return render_template('manage_rulesets.html')


@app.route('/test_suite_configuration')
def test_suite_configuration_page():
    return render_template("test_suite_configuration.html")

@app.route('/manage_rulesets_test')
def ruleset_management_page_test():
    return render_template("manage_rulesets_test.html")

# @app.route('/test_manage_rulesets')
# def test_manage_rulesets():
#     """Renders the single page for creating and managing rulesets."""
#     return render_template('test_manage_rulesets.html')

if __name__ == '__main__':
    # When running locally, ensure 'templates' and 'static' directories are correctly relative
    app.run(debug=True) # You can change port if needed