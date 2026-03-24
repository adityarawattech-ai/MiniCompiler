#include <iostream>
#include <vector>
#include <string>
#include <cctype>
#include <memory>
#include <sstream>
#include "lexer.h"

using namespace std;

// === 1. THE LEXER ===
class Lexer {
private:
    string src;
    size_t pos;

public:
    Lexer(string input) : src(input), pos(0) {}

    vector<Token> tokenize() {
        vector<Token> tokens;
        while (pos < src.length()) {
            char current = src[pos];

            if (isspace(current)) { pos++; continue; }

            if (isdigit(current)) {
                string val = "";
                while (pos < src.length() && isdigit(src[pos])) {
                    val += src[pos++];
                }
                tokens.push_back({T_NUMBER, val});
                continue;
            }

            if (current == '"') {
                pos++; // skip opening "
                string val = "";
                while (pos < src.length() && src[pos] != '"') {
                    val += src[pos++];
                }
                if (pos < src.length()) pos++; // skip closing "
                tokens.push_back({T_STRING, val});
                continue;
            }

            if (isalpha(current)) {
                string val = "";
                while (pos < src.length() && (isalnum(src[pos]) || src[pos] == '_')) {
                    val += src[pos++];
                }
                tokens.push_back({T_IDENTIFIER, val});
                continue;
            }

            switch (current) {
                case '+': tokens.push_back({T_PLUS, "+"}); break;
                case '-': tokens.push_back({T_MINUS, "-"}); break;
                case '*': tokens.push_back({T_MUL, "*"}); break;
                case '/': tokens.push_back({T_DIV, "/"}); break;
                case '(': tokens.push_back({T_LPAREN, "("}); break;
                case ')': tokens.push_back({T_RPAREN, ")"}); break;
                default:
                    tokens.push_back({T_ERROR, string(1, current)});
                    break;
            }
            pos++;
        }
        tokens.push_back({T_EOF, "EOF"});
        return tokens;
    }
};

// === 2. THE PARSER ===
class Parser {
private:
    vector<Token> tokens;
    size_t pos;

    Token peek() { return tokens[pos]; }
    Token advance() { return tokens[pos++]; }

public:
    Parser(vector<Token> t) : tokens(t), pos(0) {}

    shared_ptr<ASTNode> parseFactor() {
        Token current = peek();
        if (current.type == T_NUMBER) {
            advance();
            return make_shared<ASTNode>("Literal", current.value, "int");
        } else if (current.type == T_STRING) {
            advance();
            return make_shared<ASTNode>("Literal", current.value, "string");
        } else if (current.type == T_LPAREN) {
            advance();
            auto node = parseExpression();
            if (peek().type == T_RPAREN) advance();
            return node;
        }
        return nullptr;
    }

    shared_ptr<ASTNode> parseTerm() {
        auto left = parseFactor();
        while (peek().type == T_MUL || peek().type == T_DIV) {
            Token op = advance();
            auto right = parseFactor();
            auto newNode = make_shared<ASTNode>("BinaryOp", op.value, "");
            newNode->left = left;
            newNode->right = right;
            left = newNode;
        }
        return left;
    }

    shared_ptr<ASTNode> parseExpression() {
        auto left = parseTerm();
        while (peek().type == T_PLUS || peek().type == T_MINUS) {
            Token op = advance();
            auto right = parseTerm();
            auto newNode = make_shared<ASTNode>("BinaryOp", op.value, "");
            newNode->left = left;
            newNode->right = right;
            left = newNode;
        }
        return left;
    }
};

// === 3. SEMANTIC ANALYSIS ===
bool semanticAnalysis(shared_ptr<ASTNode> node) {
    if (!node) return true;
    if (node->type == "Literal") {
        return true;
    }
    if (node->type == "BinaryOp") {
        bool leftOk = semanticAnalysis(node->left);
        bool rightOk = semanticAnalysis(node->right);
        if (!leftOk || !rightOk) return false;
        string leftType = node->left->dataType;
        string rightType = node->right->dataType;
        string op = node->value;
        if (leftType != rightType) {
            return false; // type mismatch
        }
        if (leftType == "string" && op != "+") {
            return false; // strings only support +
        }
        node->dataType = leftType;
        return true;
    }
    return false;
}

// === 4. INTERMEDIATE CODE GENERATION (TAC) ===
int tempCount = 0;
string generateTAC(shared_ptr<ASTNode> node, vector<string>& tacLines) {
    if (!node) return "";
    if (node->type == "Literal") {
        if (node->dataType == "string") {
            return "\"" + node->value + "\"";
        }
        return node->value;
    }
    if (node->type == "BinaryOp") {
        string left = generateTAC(node->left, tacLines);
        string right = generateTAC(node->right, tacLines);
        string tempVar = "t" + to_string(++tempCount);
        tacLines.push_back(tempVar + " = " + left + " " + node->value + " " + right);
        return tempVar;
    }
    return "";
}

// === 5. OPTIMIZATION ===
void optimizeTAC(vector<string>& lines) {
    for (auto& line : lines) {
        size_t eqPos = line.find('=');
        if (eqPos == string::npos) continue;
        string rhs = line.substr(eqPos + 2);
        size_t opPos = rhs.find(" + ");
        if (opPos == string::npos) opPos = rhs.find(" - ");
        if (opPos == string::npos) opPos = rhs.find(" * ");
        if (opPos == string::npos) opPos = rhs.find(" / ");
        if (opPos == string::npos) continue;
        string left = rhs.substr(0, opPos);
        string op = rhs.substr(opPos + 1, 1);
        string right = rhs.substr(opPos + 3);
        if (left.find('"') == string::npos && right.find('"') == string::npos) {
            try {
                int l = stoi(left);
                int r = stoi(right);
                int res;
                if (op == "+") res = l + r;
                else if (op == "-") res = l - r;
                else if (op == "*") res = l * r;
                else if (op == "/" && r != 0) res = l / r;
                else continue;
                line = line.substr(0, eqPos + 2) + to_string(res);
            } catch (...) {}
        } else if (op == "+" && left[0] == '"' && right[0] == '"' && left.back() == '"' && right.back() == '"') {
            string lstr = left.substr(1, left.size()-2);
            string rstr = right.substr(1, right.size()-2);
            string res = lstr + rstr;
            line = line.substr(0, eqPos + 2) + "\"" + res + "\"";
        }
    }
}

// === 6. TARGET CODE GENERATION (MIPS) ===
vector<string> generateMIPS(const vector<string>& tac) {
    vector<string> mips;
    mips.push_back(".data");
    int strCount = 0;
    for (const auto& line : tac) {
        size_t eqPos = line.find('=');
        if (eqPos == string::npos) continue;
        string rhs = line.substr(eqPos + 2);
        size_t opPos = rhs.find(" + ");
        if (opPos == string::npos) opPos = rhs.find(" - ");
        if (opPos == string::npos) opPos = rhs.find(" * ");
        if (opPos == string::npos) opPos = rhs.find(" / ");
        if (opPos != string::npos) {
            string left = rhs.substr(0, opPos);
            string op = rhs.substr(opPos + 1, 1);
            string right = rhs.substr(opPos + 3);
            if (left[0] == '"') {
                // String concat (only for +)
                if (op == "+") {
                    string label = "str" + to_string(strCount++);
                    mips.push_back(label + ": .asciiz " + left);
                    mips.push_back("la $a0, " + label);
                    mips.push_back("li $v0, 4");
                    mips.push_back("syscall");
                }
            } else {
                // Int ops
                mips.push_back("li $t0, " + left);
                mips.push_back("li $t1, " + right);
                if (op == "+") mips.push_back("add $t2, $t0, $t1");
                else if (op == "-") mips.push_back("sub $t2, $t0, $t1");
                else if (op == "*") mips.push_back("mul $t2, $t0, $t1");
                else if (op == "/") mips.push_back("div $t2, $t0, $t1");
            }
        }
    }
    mips.push_back(".text");
    mips.push_back("li $v0, 10");
    mips.push_back("syscall");
    return mips;
}

// JSON helpers
string tokensToJSON(const vector<Token>& tokens) {
    string json = "[";
    for (size_t i = 0; i < tokens.size(); i++) {
        string typeStr;
        switch (tokens[i].type) {
            case T_NUMBER: typeStr = "NUMBER"; break;
            case T_STRING: typeStr = "STRING"; break;
            case T_PLUS: typeStr = "PLUS"; break;
            case T_MINUS: typeStr = "MINUS"; break;
            case T_MUL: typeStr = "MUL"; break;
            case T_DIV: typeStr = "DIV"; break;
            case T_LPAREN: typeStr = "LPAREN"; break;
            case T_RPAREN: typeStr = "RPAREN"; break;
            case T_IDENTIFIER: typeStr = "IDENTIFIER"; break;
            case T_EOF: typeStr = "EOF"; break;
            default: typeStr = "ERROR"; break;
        }
        json += "{\"type\": \"" + typeStr + "\", \"value\": \"" + tokens[i].value + "\"}";
        if (i < tokens.size() - 1) json += ",";
    }
    json += "]";
    return json;
}

string astToJSON(shared_ptr<ASTNode> node) {
    if (!node) return "null";
    string json = "{";
    json += "\"type\": \"" + node->type + "\",";
    json += "\"value\": \"" + node->value + "\",";
    json += "\"dataType\": \"" + node->dataType + "\",";
    json += "\"left\": " + (node->left ? astToJSON(node->left) : "null") + ",";
    json += "\"right\": " + (node->right ? astToJSON(node->right) : "null");
    json += "}";
    return json;
}

string vectorToJSON(const vector<string>& vec) {
    string json = "[";
    for (size_t i = 0; i < vec.size(); i++) {
        json += "\"" + vec[i] + "\"";
        if (i < vec.size() - 1) json += ",";
    }
    json += "]";
    return json;
}

// Main function
int main(int argc, char* argv[]) {
    string input = (argc > 1) ? argv[1] : "2 + 3";

    // PHASE 1: Lexical Analysis
    Lexer lexer(input);
    vector<Token> tokens = lexer.tokenize();

    // PHASE 2: Syntax Analysis
    Parser parser(tokens);
    auto ast = parser.parseExpression();
    if (!ast) {
        cout << "{\"error\": \"Syntax error\"}" << endl;
        return 1;
    }

    // PHASE 3: Semantic Analysis
    bool semanticOk = semanticAnalysis(ast);

    // PHASE 4: ICG
    vector<string> tac;
    generateTAC(ast, tac);

    // PHASE 5: Optimization
    vector<string> optimized = tac;
    optimizeTAC(optimized);

    // PHASE 6: MIPS
    vector<string> mips = generateMIPS(optimized);

    // Output JSON
    cout << "{"
         << "\"tokens\": " << tokensToJSON(tokens) << ","
         << "\"ast\": " << astToJSON(ast) << ","
         << "\"semantic\": {\"valid\": " << (semanticOk ? "true" : "false") << "},"
         << "\"tac\": " << vectorToJSON(tac) << ","
         << "\"optimized\": " << vectorToJSON(optimized) << ","
         << "\"mips\": " << vectorToJSON(mips)
         << "}" << endl;

    return 0;
}