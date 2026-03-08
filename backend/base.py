from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import json
from datetime import datetime
from sympy import symbols, diff, integrate, sympify, Matrix
from sympy.parsing.sympy_parser import parse_expr
import traceback

# ============================================================================
# STEP 1: DATABASE SETUP
# ============================================================================
# SQLite is a file-based database (no server needed). Perfect for single user.
# We'll create a 'calculations' table to store every calculation result.

DATABASE = 'calculator.db'

def init_db():
    """Create the database table if it doesn't exist."""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    # Create calculations table with all the fields we designed
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS calculations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            expression TEXT NOT NULL,
            result TEXT NOT NULL,
            operation TEXT NOT NULL,
            input_type TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            error BOOLEAN DEFAULT 0
        )
    ''')
    
    conn.commit()
    conn.close()

def save_calculation(expression, result, operation, input_type=None, error=False):
    """Save a calculation to the database."""
    conn = sqlite3.connect(DATABASE)
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO calculations (expression, result, operation, input_type, error)
        VALUES (?, ?, ?, ?, ?)
    ''', (expression, result, operation, input_type, error))
    
    conn.commit()
    conn.close()

# ============================================================================
# STEP 2: FLASK APP INITIALIZATION
# ============================================================================
# Create the Flask app and enable CORS (so React can talk to it from localhost:5173)

app = Flask(__name__)
CORS(app)  # Allow requests from any origin (fine for personal app)

# Initialize the database when app starts
init_db()

# ============================================================================
# STEP 3: HELPER FUNCTION FOR RESPONSES
# ============================================================================
# This standardizes all API responses so frontend always knows what to expect

def success_response(result, operation, input_expr, timestamp=None):
    """Return a successful calculation response."""
    if timestamp is None:
        timestamp = datetime.now().isoformat()
    
    # For RREF, keep result as array; for others, convert to string
    result_value = result if operation == 'rref' else str(result)
    
    return jsonify({
        'success': True,
        'result': result_value,
        'operation': operation,
        'input': input_expr,
        'timestamp': timestamp
    }), 200

def error_response(error_msg, details, operation=None, input_expr=None, status_code=400):
    """Return an error response."""
    response = {
        'success': False,
        'error': error_msg,
        'details': details
    }
    
    if operation:
        response['operation'] = operation
    if input_expr:
        response['input'] = input_expr
    
    return jsonify(response), status_code

# ============================================================================
# STEP 4: ENDPOINT 1 - POST /api/derivative
# ============================================================================
# Takes a symbolic expression and a variable, returns the derivative

@app.route('/api/derivative', methods=['POST'])
def calculate_derivative():
    """
    Calculate the derivative of an expression.
    
    Expected JSON:
    {
        "expression": "x**2",
        "variable": "x"
    }
    """
    try:
        data = request.get_json()
        
        # Validate input
        if not data or 'expression' not in data or 'variable' not in data:
            return error_response(
                'Missing required fields',
                'Send JSON with "expression" and "variable" fields',
                status_code=400
            )
        
        expression_str = data['expression']
        variable_str = data['variable']
        
        # Parse the expression and variable using SymPy
        variable = symbols(variable_str)
        expression = parse_expr(expression_str)
        
        # Calculate the derivative
        result = diff(expression, variable)
        
        # Save to database
        input_display = f"d/d{variable_str} ({expression_str})"
        save_calculation(expression_str, str(result), 'derivative', 'symbolic')
        
        return success_response(result, 'derivative', input_display)
    
    except SyntaxError as e:
        return error_response(
            'Invalid mathematical expression',
            str(e),
            'derivative',
            data.get('expression') if data else None,
            status_code=400
        )
    except Exception as e:
        save_calculation(
            data.get('expression', '') if data else '',
            str(e),
            'derivative',
            error=True
        )
        return error_response(
            'Cannot compute derivative',
            str(e),
            'derivative',
            data.get('expression') if data else None,
            status_code=422
        )

# ============================================================================
# STEP 5: ENDPOINT 2 - POST /api/integral
# ============================================================================
# Takes a symbolic expression and variable, returns the indefinite integral

@app.route('/api/integral', methods=['POST'])
def calculate_integral():
    """
    Calculate the indefinite integral of an expression.
    
    Expected JSON:
    {
        "expression": "2*x",
        "variable": "x"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'expression' not in data or 'variable' not in data:
            return error_response(
                'Missing required fields',
                'Send JSON with "expression" and "variable" fields',
                status_code=400
            )
        
        expression_str = data['expression']
        variable_str = data['variable']
        
        variable = symbols(variable_str)
        expression = parse_expr(expression_str)
        
        # Calculate the indefinite integral
        result = integrate(expression, variable)
        
        input_display = f"∫ ({expression_str}) d{variable_str}"
        save_calculation(expression_str, str(result), 'integral', 'symbolic')
        
        return success_response(result, 'integral', input_display)
    
    except SyntaxError as e:
        return error_response(
            'Invalid mathematical expression',
            str(e),
            'integral',
            data.get('expression') if data else None,
            status_code=400
        )
    except Exception as e:
        save_calculation(
            data.get('expression', '') if data else '',
            str(e),
            'integral',
            error=True
        )
        return error_response(
            'Cannot compute integral',
            str(e),
            'integral',
            data.get('expression') if data else None,
            status_code=422
        )

# ============================================================================
# STEP 6: ENDPOINT 3 - POST /api/scientific
# ============================================================================
# Evaluates scientific functions (sin, cos, sqrt, log, etc.) at a given number

@app.route('/api/scientific', methods=['POST'])
def calculate_scientific():
    """
    Evaluate a scientific function at a given value.
    
    Expected JSON:
    {
        "expression": "sin(x)",
        "value": 0.5
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'expression' not in data or 'value' not in data:
            return error_response(
                'Missing required fields',
                'Send JSON with "expression" and "value" fields',
                status_code=400
            )
        
        expression_str = data['expression']
        value = data['value']
        
        # Parse expression with 'x' as the variable
        x = symbols('x')
        expression = parse_expr(expression_str)
        
        # Substitute the value and evaluate
        result = expression.subs(x, value)
        result_numeric = float(result)
        
        input_display = f"{expression_str} at x={value}"
        save_calculation(expression_str, str(result_numeric), 'scientific', 'numeric')
        
        return success_response(result_numeric, 'scientific', input_display)
    
    except (ValueError, TypeError) as e:
        return error_response(
            'Invalid input',
            f'Value must be a number: {str(e)}',
            'scientific',
            data.get('expression') if data else None,
            status_code=400
        )
    except Exception as e:
        save_calculation(
            data.get('expression', '') if data else '',
            str(e),
            'scientific',
            error=True
        )
        return error_response(
            'Cannot evaluate expression',
            str(e),
            'scientific',
            data.get('expression') if data else None,
            status_code=422
        )

# ============================================================================
# STEP 7: ENDPOINT 4 - POST /api/rref
# ============================================================================
# Converts a matrix to Reduced Row Echelon Form (linear algebra)

@app.route('/api/rref', methods=['POST'])
def calculate_rref():
    """
    Convert a matrix to Reduced Row Echelon Form (RREF).
    
    Expected JSON:
    {
        "matrix": [
            [1, 2, 3],
            [4, 5, 6],
            [7, 8, 9]
        ]
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'matrix' not in data:
            return error_response(
                'Missing required field',
                'Send JSON with "matrix" field (2D array)',
                status_code=400
            )
        
        matrix_data = data['matrix']
        
        # Validate matrix structure
        if not isinstance(matrix_data, list) or not all(isinstance(row, list) for row in matrix_data):
            raise ValueError('Matrix must be a 2D array (list of lists)')
        
        # Create SymPy Matrix and calculate RREF
        matrix = Matrix(matrix_data)
        rref_matrix, pivot_cols = matrix.rref()
        
        # Convert result to regular Python floats (SymPy returns symbolic numbers)
        result_list = [[float(cell) for cell in row] for row in rref_matrix.tolist()]
        
        input_display = f"{len(matrix_data)}x{len(matrix_data[0])} matrix"
        save_calculation(json.dumps(matrix_data), json.dumps(result_list), 'rref', 'matrix')
        
        return success_response(result_list, 'rref', input_display)
    
    except ValueError as e:
        return error_response(
            'Invalid matrix format',
            str(e),
            'rref',
            'matrix',
            status_code=400
        )
    except Exception as e:
        save_calculation(
            json.dumps(data.get('matrix', [])) if data else '[]',
            str(e),
            'rref',
            error=True
        )
        return error_response(
            'Cannot compute RREF',
            str(e),
            'rref',
            'matrix',
            status_code=422
        )

# ============================================================================
# STEP 8: ENDPOINT 5 - POST /api/calculate (Simple Math)
# ============================================================================
# Evaluates simple math expressions like "2 + 2", "5 * 3", etc.

@app.route('/api/calculate', methods=['POST'])
def calculate_simple():
    """
    Evaluate a simple math expression.
    
    Expected JSON:
    {
        "expression": "2 + 2"
    }
    """
    try:
        data = request.get_json()
        
        if not data or 'expression' not in data:
            return error_response(
                'Missing required field',
                'Send JSON with "expression" field',
                status_code=400
            )
        
        expression_str = data['expression']
        
        # Use SymPy to safely evaluate the expression
        expression = parse_expr(expression_str)
        result = float(expression.evalf())
        
        # Format result nicely (remove trailing zeros)
        if result == int(result):
            result = int(result)
        
        save_calculation(expression_str, str(result), 'simple', 'numeric')
        
        return success_response(result, 'simple', expression_str)
    
    except Exception as e:
        save_calculation(
            data.get('expression', '') if data else '',
            str(e),
            'simple',
            error=True
        )
        return error_response(
            'Cannot evaluate expression',
            str(e),
            'simple',
            data.get('expression') if data else None,
            status_code=422
        )

# ============================================================================
# STEP 9: ENDPOINT 6 - GET /api/history
# ============================================================================
# Retrieves the last 100 calculations from the database

@app.route('/api/history', methods=['GET'])
def get_history():
    """
    Get the last 100 calculations from the database.
    """
    try:
        conn = sqlite3.connect(DATABASE)
        cursor = conn.cursor()
        
        # Get last 100 calculations, ordered by most recent first
        cursor.execute('''
            SELECT id, expression, result, operation, timestamp
            FROM calculations
            WHERE error = 0
            ORDER BY timestamp DESC
            LIMIT 100
        ''')
        
        rows = cursor.fetchall()
        conn.close()
        
        # Convert rows to list of dicts
        calculations = []
        for row in rows:
            calculations.append({
                'id': row[0],
                'expression': row[1],
                'result': row[2],
                'operation': row[3],
                'timestamp': row[4]
            })
        
        return jsonify({
            'success': True,
            'calculations': calculations,
            'count': len(calculations)
        }), 200
    
    except Exception as e:
        return error_response(
            'Cannot retrieve history',
            str(e),
            status_code=500
        )

# ============================================================================
# STEP 9: ERROR HANDLING - 404 for unknown routes
# ============================================================================

@app.errorhandler(404)
def not_found(error):
    return error_response(
        'Endpoint not found',
        f'The endpoint you requested does not exist',
        status_code=404
    )

# ============================================================================
# STEP 10: RUN THE APP
# ============================================================================

if __name__ == '__main__':
    # Run Flask on localhost:5001 in debug mode during development
    # (5000 is used by macOS AirTunes, so we use 5001 instead)
    app.run(debug=True, port=5001)
