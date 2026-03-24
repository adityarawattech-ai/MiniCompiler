import re
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

# ✅ CORS FIX
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CompileRequest(BaseModel):
    code: str


# ================= TOKENIZER =================
def python_tokenize(source: str):
    tokens = []
    i = 0

    while i < len(source):
        ch = source[i]

        if ch.isspace():
            i += 1
            continue

        if ch.isdigit():
            v = ""
            while i < len(source) and source[i].isdigit():
                v += source[i]
                i += 1
            tokens.append({"type": "NUMBER", "value": v})
            continue

        if ch == '"':
            i += 1
            v = ""
            while i < len(source) and source[i] != '"':
                v += source[i]
                i += 1
            i += 1
            tokens.append({"type": "STRING", "value": v})
            continue

        if ch in "+-*/()":
            token_map = {
                '+': 'PLUS', '-': 'MINUS',
                '*': 'MUL', '/': 'DIV',
                '(': 'LPAREN', ')': 'RPAREN'
            }
            tokens.append({"type": token_map[ch], "value": ch})
            i += 1
            continue

        raise ValueError(f"Invalid character: {ch}")

    tokens.append({"type": "EOF", "value": "EOF"})
    return tokens


# ================= PARSER =================
def python_parse(tokens):
    idx = 0

    def peek():
        return tokens[idx]

    def advance():
        nonlocal idx
        tok = tokens[idx]
        idx += 1
        return tok

    def factor():
        tok = peek()

        if tok["type"] == "NUMBER":
            advance()
            return {"type": "Literal", "value": tok["value"], "dataType": "int"}

        if tok["type"] == "STRING":
            advance()
            return {"type": "Literal", "value": tok["value"], "dataType": "string"}

        if tok["type"] == "LPAREN":
            advance()
            node = expr()
            if peek()["type"] != "RPAREN":
                raise ValueError("Missing ')'")
            advance()
            return node

        raise ValueError("Invalid syntax")

    def term():
        node = factor()
        while peek()["type"] in ("MUL", "DIV"):
            op = advance()
            node = {
                "type": "BinaryOp",
                "value": "*" if op["type"] == "MUL" else "/",
                "left": node,
                "right": factor()
            }
        return node

    def expr():
        node = term()
        while peek()["type"] in ("PLUS", "MINUS"):
            op = advance()
            node = {
                "type": "BinaryOp",
                "value": "+" if op["type"] == "PLUS" else "-",
                "left": node,
                "right": term()
            }
        return node

    ast = expr()
    return ast


# ================= SEMANTIC =================
def python_semantic_analysis(node):
    if not node:
        raise ValueError("Empty AST")

    if node["type"] == "Literal":
        return node["dataType"]

    if node["type"] != "BinaryOp":
        raise ValueError(f"Unsupported AST node type: {node['type']}")

    left_type = python_semantic_analysis(node["left"])
    right_type = python_semantic_analysis(node["right"])

    if left_type != right_type:
        raise ValueError(f"Type mismatch: {left_type} vs {right_type}")

    if left_type == "string" and node["value"] != "+":
        raise ValueError("Only + operator allowed for strings")

    node["dataType"] = left_type
    return left_type


# ================= TAC =================
def python_generate_tac(node, tac, temp=[0]):
    if node["type"] == "Literal":
        return f'"{node["value"]}"' if node["dataType"] == "string" else node["value"]

    l = python_generate_tac(node["left"], tac, temp)
    r = python_generate_tac(node["right"], tac, temp)

    temp[0] += 1
    t = f"t{temp[0]}"
    tac.append(f"{t} = {l} {node['value']} {r}")
    return t


# ================= OPTIMIZATION =================
def python_optimize_tac(tac):
    optimized = []
    for line in tac:
        m = re.match(r"^(t\d+)\s*=\s*(.+)\s([+\-*/])\s(.+)$", line)
        if not m:
            optimized.append(line)
            continue

        target, left, op, right = m.group(1), m.group(2).strip(), m.group(3), m.group(4).strip()

        # integer constant folding
        if re.fullmatch(r"-?\d+", left) and re.fullmatch(r"-?\d+", right):
            lval, rval = int(left), int(right)
            if op == "+": res = lval + rval
            elif op == "-": res = lval - rval
            elif op == "*": res = lval * rval
            elif op == "/":
                if rval == 0:
                    optimized.append(line)
                    continue
                res = lval // rval
            optimized.append(f"{target} = {res}")
            continue

        # string concatenation folding
        if op == "+" and re.fullmatch(r'".*"', left) and re.fullmatch(r'".*"', right):
            lstr = left[1:-1]
            rstr = right[1:-1]
            optimized.append(f"{target} = \"{lstr + rstr}\"")
            continue

        optimized.append(line)

    return optimized


# ================= MIPS =================
def python_generate_mips(tac):
    mips = [".data"]
    str_index = 0

    text_lines = []
    for line in tac:
        m = re.match(r"^(t\d+)\s*=\s*(.+)\s([+\-*/])\s(.+)$", line)
        if not m:
            continue

        left, op, right = m.group(2).strip(), m.group(3), m.group(4).strip()

        # string concat path (emit print for each string literal)
        if op == "+" and re.fullmatch(r'".*"', left) and re.fullmatch(r'".*"', right):
            label1 = f"str{str_index}"
            mips.append(f"{label1}: .asciiz {left}")
            str_index += 1
            label2 = f"str{str_index}"
            mips.append(f"{label2}: .asciiz {right}")
            str_index += 1

            text_lines.append(f"la $a0, {label1}")
            text_lines.append("li $v0, 4")
            text_lines.append("syscall")
            text_lines.append(f"la $a0, {label2}")
            text_lines.append("li $v0, 4")
            text_lines.append("syscall")
            continue

        # arithmetic int path
        if re.fullmatch(r"-?\d+", left) and re.fullmatch(r"-?\d+", right):
            text_lines.append(f"li $t0, {left}")
            text_lines.append(f"li $t1, {right}")
            if op == "+": text_lines.append("add $t2, $t0, $t1")
            elif op == "-": text_lines.append("sub $t2, $t0, $t1")
            elif op == "*": text_lines.append("mul $t2, $t0, $t1")
            elif op == "/":
                text_lines.append("div $t0, $t1")
                text_lines.append("mflo $t2")
            continue

        # fallback for variable ops or non-literal operands
        text_lines.append(f"# Unsupported MIPS conversion for: {line}")

    mips.append(".text")
    mips.extend(text_lines)
    mips.append("li $v0, 10")
    mips.append("syscall")
    return mips


# ================= ANALYSIS =================
def generate_analysis(data):
    return {
        "lexical_explanation": "Tokens generated from input",
        "syntax_explanation": "AST built successfully",
        "semantic_explanation": "Semantic check performed",
        "icg_explanation": "Three-address code generated",
        "optimization_explanation": "No optimization applied",
        "mips_explanation": "MIPS placeholder generated",
    }


# ================= API =================
@app.post("/compile")
def compile_code(req: CompileRequest):
    try:
        tokens = python_tokenize(req.code)
        ast = python_parse(tokens)

        semantic_result = {"valid": True, "message": "Semantic analysis passed"}
        try:
            python_semantic_analysis(ast)
        except Exception as e:
            semantic_result = {"valid": False, "message": str(e)}

        tac = []
        python_generate_tac(ast, tac)

        optimized = python_optimize_tac(tac)
        mips = python_generate_mips(optimized)

        result = {
            "tokens": tokens,
            "ast": ast,
            "semantic": semantic_result,
            "tac": tac,
            "optimized": optimized,
            "mips": mips,
        }

        result["analysis"] = generate_analysis(result)

        return result

    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}