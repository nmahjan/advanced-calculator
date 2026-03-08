# Advanced Calculator

A personal web calculator with Flask backend and React frontend supporting derivatives, integrals, RREF, scientific calculations, and simple math with history tracking.

## Features

- Simple Calculator: Basic arithmetic operations
- Derivative Calculator: Symbolic differentiation using SymPy
- Integral Calculator: Symbolic integration using SymPy
- Scientific Calculator: sin, cos, tan, log, sqrt, factorial
- RREF Calculator: Reduced Row Echelon Form for matrices
- History Panel: SQLite-backed history of all calculations

## Tech Stack

- Backend: Python, Flask, SymPy, SQLite
- Frontend: React, Vite, Tailwind CSS

## Setup

### Backend
cd backend
pip install flask flask-cors sympy
python base.py
Server runs on http://localhost:5001

### Frontend
cd frontend
npm install
npm run dev
App runs on http://localhost:5173
