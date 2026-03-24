# MiniCompiler: Interactive Compiler Visualizer

A full-stack web application that visualizes the compilation process of simple arithmetic expressions. Built with React (frontend), FastAPI (backend), and C++ (compiler logic), this tool demonstrates lexical analysis, syntax analysis, semantic analysis, intermediate code generation, optimization, and target code generation (MIPS assembly).

## 🚀 Features

- **Interactive Compiler Visualization**: Step through each phase of compilation with real-time feedback.
- **Expression Support**: Handles numbers, strings, and basic arithmetic operations (+, -, *, /).
- **AST Visualization**: Interactive tree view of the Abstract Syntax Tree (AST).
- **Semantic Analysis**: Type checking and error reporting for expressions.
- **Intermediate Code (TAC)**: Three-Address Code generation.
- **Optimization**: Constant folding for integers and strings.
- **MIPS Code Generation**: Assembly code output for supported operations.
- **Chatbot Assistant**: AI-powered explanations for compiler concepts.
- **Responsive UI**: Modern React interface with routing.

## 🏗️ Architecture

### Components

1. **Frontend (React + Vite)**
   - User interface for inputting expressions and viewing results.
   - Fetches data from backend API.
   - Uses React Router for navigation.
   - Visualizes AST with react-d3-tree.

2. **Backend (FastAPI)**
   - REST API serving compilation results.
   - Implements lexer, parser, semantic analyzer, TAC generator, optimizer, and MIPS generator in Python.
   - Handles CORS for frontend-backend communication.

3. **Compiler Logic (C++)**
   - Core compiler implementation in C++.
   - Includes lexer, parser, semantic analysis, TAC generation, optimization, and MIPS code generation.
   - Header file `lexer.h` defines tokens and AST nodes.

### Data Flow

1. User inputs expression in frontend.
2. Frontend sends POST request to `/compile` endpoint.
3. Backend tokenizes, parses, analyzes, generates code, and optimizes.
4. Backend returns JSON with all phases' data.
5. Frontend displays results in panels and tree view.

## 📋 Prerequisites

- **Node.js** (v16 or higher) for frontend.
- **Python** (v3.8 or higher) with FastAPI and Uvicorn for backend.
- **C++ Compiler** (g++ or clang++) for compiler logic (optional, for building C++ code).
- **Git** for cloning the repository.

## 🛠️ Installation

### Clone the Repository

```bash
git clone <repository-url>
cd MiniCompiler
```

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend_api
   ```

2. Install Python dependencies:
   ```bash
   pip install fastapi uvicorn pydantic
   ```

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend_ui
   ```

2. Install Node.js dependencies:
   ```bash
   npm install
   ```

### Compiler Logic (Optional)

1. Navigate to compiler directory:
   ```bash
   cd compiler_logic
   ```

2. Compile C++ code (requires g++):
   ```bash
   g++ -std=c++17 compiler.cpp -o compiler
   ```

## 🚀 Usage

### Running the Application

1. **Start Backend** (Terminal 1):
   ```bash
   cd backend_api
   python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

2. **Start Frontend** (Terminal 2):
   ```bash
   cd frontend_ui
   npm run dev
   ```

3. Open your browser and go to `http://localhost:5173` (or the port shown by Vite).

4. Navigate to `/compiler` and enter an expression like `2 + 3` or `"Hello" + " World"`.

### Example Usage

- Input: `2 + 3`
  - Tokens: NUMBER(2), PLUS(+), NUMBER(3)
  - AST: BinaryOp(+) with left: Literal(2), right: Literal(3)
  - Semantic: Valid (int + int)
  - TAC: `t1 = 2 + 3`
  - Optimized: `t1 = 5` (constant folding)
  - MIPS: Assembly code for addition

- Input: `"Hi" + " there"`
  - Similar phases with string concatenation.

## 📚 API Documentation

### Endpoints

#### POST `/compile`

Compiles the given expression and returns all compilation phases.

**Request Body:**
```json
{
  "code": "2 + 3"
}
```

**Response:**
```json
{
  "tokens": [
    {"type": "NUMBER", "value": "2"},
    {"type": "PLUS", "value": "+"},
    {"type": "NUMBER", "value": "3"},
    {"type": "EOF", "value": "EOF"}
  ],
  "ast": {
    "type": "BinaryOp",
    "value": "+",
    "dataType": "int",
    "left": {"type": "Literal", "value": "2", "dataType": "int"},
    "right": {"type": "Literal", "value": "3", "dataType": "int"}
  },
  "semantic": {"valid": true, "message": "Semantic analysis passed"},
  "tac": ["t1 = 2 + 3"],
  "optimized": ["t1 = 5"],
  "mips": [".data", ".text", "li $t0, 2", "li $t1, 3", "add $t2, $t0, $t1", "li $v0, 10", "syscall"],
  "analysis": {
    "lexical_explanation": "Tokens generated from input",
    "syntax_explanation": "AST built successfully",
    "semantic_explanation": "Semantic check performed",
    "icg_explanation": "Three-address code generated",
    "optimization_explanation": "Constant folding applied",
    "mips_explanation": "MIPS assembly generated"
  }
}
```

#### GET `/health`

Returns server health status.

**Response:**
```json
{"status": "ok"}
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in `frontend_ui/`:

```
VITE_BACKEND_URL=http://127.0.0.1:8000
```

This allows changing the backend URL without code changes.

### VS Code Configuration

For C++ IntelliSense, ensure `.vscode/c_cpp_properties.json` is configured with MinGW paths.

## 🐛 Troubleshooting

### Common Issues

1. **ERR_CONNECTION_REFUSED**
   - Ensure backend is running on port 8000.
   - Check firewall settings.

2. **CORS Errors**
   - Backend has CORS middleware enabled for development.

3. **Module Not Found (React)**
   - Run `npm install` in `frontend_ui/`.

4. **C++ Compilation Errors**
   - Install MinGW and add to PATH.
   - Use `g++ -std=c++17 compiler.cpp -o compiler`.

5. **Port Already in Use**
   - Vite will auto-assign another port (e.g., 5174).

### Logs

- Backend logs appear in the terminal running Uvicorn.
- Frontend logs in browser console (F12).

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature-name`.
3. Commit changes: `git commit -am 'Add feature'`.
4. Push to branch: `git push origin feature-name`.
5. Submit a pull request.

### Development Guidelines

- Follow PEP 8 for Python code.
- Use ESLint for JavaScript/React.
- Write tests for new features.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [FastAPI](https://fastapi.tiangolo.com/), [React](https://reactjs.org/), and [Vite](https://vitejs.dev/).
- AST visualization using [react-d3-tree](https://github.com/bkrem/react-d3-tree).
- Inspired by compiler construction principles.

## 📞 Support

For questions or issues, please open an issue on GitHub or contact the maintainers.