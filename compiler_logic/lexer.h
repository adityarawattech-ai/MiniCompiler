#ifndef LEXER_H
#define LEXER_H

#include <string>
#include <vector>
#include <memory>

// 1. Define the categories of tokens
enum TokenType {
    T_NUMBER,      // 5, 10
    T_STRING,      // "Hello"
    T_PLUS,        // +
    T_MINUS,       // -
    T_MUL,         // *
    T_DIV,         // /
    T_LPAREN,      // (
    T_RPAREN,      // )
    T_IDENTIFIER,  // optional, e.g., variables
    T_EOF,         // End of Input
    T_ERROR        // Any character we don't recognize
};

// 2. Structure to hold a single Token
struct Token {
    TokenType type;
    std::string value;
};

// 3. Represents a node in our Abstract Syntax Tree (AST)
struct ASTNode {
    std::string type;          // "Literal" or "BinaryOp"
    std::string value;         // e.g., "10", "+", "Hello"
    std::string dataType;      // "int" or "string" (added for semantic)
    std::shared_ptr<ASTNode> left;
    std::shared_ptr<ASTNode> right;

    // Constructor to easily create new nodes
    ASTNode(std::string t, std::string v, std::string dt = "")
        : type(t), value(v), dataType(dt), left(nullptr), right(nullptr) {}
};

#endif