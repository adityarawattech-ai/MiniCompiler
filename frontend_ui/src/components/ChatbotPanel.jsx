import React, { useEffect, useMemo, useRef, useState } from 'react';

/**
 * Levenshtein distance for fuzzy string matching (typo tolerance)
 * Helps catch "ats" -> "ast", "tok" -> "token", etc.
 */
const levenshteinDistance = (a, b) => {
  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;
  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const indicator = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + indicator
      );
    }
  }
  return matrix[b.length][a.length];
};

/**
 * Fuzzy keyword matching with similarity threshold
 * Returns { keyword, similarity } for best match
 */
const fuzzyMatch = (input, keywords, threshold = 0.7) => {
  const matches = keywords.map(kw => ({
    keyword: kw,
    distance: levenshteinDistance(input.toLowerCase(), kw.toLowerCase()),
    maxLen: Math.max(input.length, kw.length)
  }));
  
  const scored = matches.map(m => ({
    ...m,
    similarity: 1 - (m.distance / m.maxLen)
  }));
  
  const best = scored.reduce((prev, curr) => 
    curr.similarity > prev.similarity ? curr : prev
  );
  
  return best.similarity >= threshold ? best.keyword : null;
};

/**
 * Comprehensive Q&A knowledge base for compiler concepts
 * Beginner-friendly with explanations and examples
 */
const knowledgeBase = {
  // Lexical Analysis
  'tokens': {
    category: 'Lexical Analysis',
    explanation: 'Tokens are the smallest meaningful units of code. The lexer breaks your source code into tokens like keywords, identifiers, operators, and literals.',
    example: 'Input: "2 + 3" → Tokens: NUMBER(2), PLUS(+), NUMBER(3)',
    concepts: ['lexing', 'lexer', 'lexical analysis', 'tokenization']
  },
  'lexer': {
    category: 'Lexical Analysis',
    explanation: 'The lexer (lexical analyzer) scans the source code character-by-character and produces a stream of tokens. It ignores whitespace and comments.',
    example: 'Input: "x = 10" → Output: IDENTIFIER, ASSIGN, NUMBER',
    concepts: ['lexical analysis', 'scanner', 'tokenizer']
  },
  'token types': {
    category: 'Lexical Analysis',
    explanation: 'Token types classify tokens: IDENTIFIER (variable names), KEYWORD (if, else), OPERATOR (+, -, *), NUMBER (123), STRING ("text"), DELIMITER ({, }, etc.)',
    example: 'In "int x = 5;": KEYWORD, IDENTIFIER, OPERATOR, NUMBER, DELIMITER',
    concepts: ['classification', 'token categories']
  },

  // Syntax Analysis
  'ast': {
    category: 'Syntax Analysis',
    explanation: 'An Abstract Syntax Tree (AST) represents the structure of your code as a tree. Each node is an operation/expression, and children are operands or sub-expressions.',
    example: 'Expression "2 + 3 * 4" becomes: ADD(2, MUL(3, 4)) respecting operator precedence',
    concepts: ['abstract syntax tree', 'parse tree', 'syntax tree', 'tree']
  },
  'parser': {
    category: 'Syntax Analysis',
    explanation: 'The parser takes tokens from the lexer and builds an AST by applying grammar rules. It checks if your code follows the language syntax.',
    example: 'Tokens [ID, ASSIGN, NUM] match the rule: "statement = identifier ASSIGN number"',
    concepts: ['syntax analysis', 'parsing', 'syntax checker']
  },
  'syntax': {
    category: 'Syntax Analysis',
    explanation: 'Syntax is the set of rules that define how code must be written. A syntax error means code doesn\'t follow these rules (e.g., missing semicolon).',
    example: 'Valid: "int x = 5;" | Invalid: "int x = 5" (missing semicolon if required)',
    concepts: ['syntax rules', 'grammar', 'language rules']
  },
  'grammar': {
    category: 'Syntax Analysis',
    explanation: 'Grammar is a formal specification of syntax. It defines production rules showing how valid statements are constructed from tokens.',
    example: 'Rule: expression := number PLUS number (means: a number, then +, then another number)',
    concepts: ['syntax rules', 'BNF', 'EBNF', 'formal language']
  },

  // Semantic Analysis
  'semantic': {
    category: 'Semantic Analysis',
    explanation: 'Semantic analysis checks if your code makes logical sense. It verifies types, variable declarations, scope, and operations are valid.',
    example: 'Error: "string x = 5 + y;" if y is undefined, or type mismatch',
    concepts: ['semantic analysis', 'type checking', 'meaning', 'logic']
  },
  'type checking': {
    category: 'Semantic Analysis',
    explanation: 'Type checking verifies that operations use compatible data types. E.g., you can\'t add a number to a string without conversion.',
    example: 'Valid: 2 + 3 | Invalid: "hello" + 5 (string + number without casting)',
    concepts: ['type system', 'type safety', 'semantic analysis']
  },
  'scope': {
    category: 'Semantic Analysis',
    explanation: 'Scope determines where a variable is accessible. Variables are valid within their declared scope (function, block, etc.).',
    example: 'Variable declared in function A is not accessible in function B',
    concepts: ['variable scope', 'namespace', 'visibility']
  },

  // Intermediate Code
  'tac': {
    category: 'Code Generation',
    explanation: 'Three-Address Code (TAC) is an intermediate representation. Each instruction has at most 3 operands: result, operand1, operand2.',
    example: 'Expression "a = b + c * d" becomes: t1 = c * d; a = b + t1',
    concepts: ['three-address code', 'intermediate code', 'icg', 'intermediate representation', 'ir']
  },
  'intermediate code': {
    category: 'Code Generation',
    explanation: 'Intermediate code is between high-level source code and low-level machine code. It simplifies optimization and code generation.',
    example: 'TAC, bytecode, and LLVM IR are types of intermediate code',
    concepts: ['intermediate representation', 'ir', 'code generation']
  },

  // Optimization
  'optimization': {
    category: 'Optimization',
    explanation: 'Optimization improves code efficiency: speed, memory usage, or code size. Common: dead code removal, constant folding, loop optimization.',
    example: 'Dead code: "x = 5; y = 10; return x;" (y = 10 is unused and removed)',
    concepts: ['code optimization', 'peephole optimization', 'constant folding']
  },
  'constant folding': {
    category: 'Optimization',
    explanation: 'Constant folding is an optimization that evaluates constant expressions at compile time instead of runtime.',
    example: 'Instead of "x = 3 + 4" at runtime, compiler calculates "x = 7" at compile time',
    concepts: ['optimization', 'compile-time evaluation']
  },

  // General
  'compiler': {
    category: 'General',
    explanation: 'A compiler translates source code (high-level) to machine code (low-level). Phases: Lexical → Syntax → Semantic → Codegen → Optimization.',
    example: 'Input C code → Lexer → Parser → Semantic → TAC → Machine code → Output binary',
    concepts: ['compilation', 'translation', 'phases']
  },
  'phases': {
    category: 'General',
    explanation: 'Compiler phases: 1) Lexical (tokens) 2) Syntax (AST) 3) Semantic (validation) 4) Code Gen (TAC) 5) Optimization 6) Target code.',
    example: 'Code "2+3" flows through all phases to become executable instructions',
    concepts: ['compilation phases', 'pipeline', 'workflow']
  }
};

// Extract all keyword variations for fuzzy matching
const allKeywords = Object.keys(knowledgeBase).concat(
  Object.values(knowledgeBase).flatMap(kb => kb.concepts || [])
);

/**
 * Get concept explanation from knowledge base
 */
const getConceptExplanation = (keyword) => {
  const concept = knowledgeBase[keyword];
  if (!concept) return null;
  
  return {
    category: concept.category,
    explanation: concept.explanation,
    example: concept.example
  };
};

/**
 * Build AST node summary with structure
 */
const countAstNodes = (ast) => {
  let count = 0;
  const walk = (node) => {
    if (!node || node === 'null') return;
    count += 1;
    if (node.left) walk(node.left);
    if (node.right) walk(node.right);
  };
  walk(ast);
  return count;
};

const depthAst = (ast) => {
  if (!ast || ast === 'null') return 0;
  return 1 + Math.max(depthAst(ast.left), depthAst(ast.right));
};

const buildAstResponse = (ast) => {
  if (!ast) return 'No AST available yet. Compile code to generate it.';
  const totalNodes = countAstNodes(ast);
  const treeDepth = depthAst(ast);
  return [
    '📊 **AST Analysis:**',
    `Root: ${ast.value} (${ast.type})${ast.dataType ? ` [${ast.dataType}]` : ''}`,
    `Nodes: ${totalNodes} | Depth: ${treeDepth}`,
    `Structure: ${ast.value}${ast.left ? ` ← ${ast.left.value}` : ''}${ast.right ? ` | ${ast.right.value} →` : ''}`,
    '',
    '💡 *The AST shows how your expression is structured. Nodes represent operations; branches represent operands.*'
  ].join('\n');
};

/**
 * Build tokens response with categorization
 */
const buildTokensResponse = (tokens) => {
  if (!tokens || tokens.length === 0) return 'No tokens generated yet. Compile code to generate tokens.';
  
  const grouped = tokens.reduce((acc, token) => {
    acc[token.type] = (acc[token.type] || 0) + 1;
    return acc;
  }, {});
  
  const groupSummary = Object.entries(grouped)
    .map(([type, count]) => `• ${type}: ${count}`)
    .join('\n');
  
  const examples = tokens.slice(0, 6).map(t => `  ${t.type}: "${t.value}"`).join('\n');
  
  return [
    '🔤 **Token Analysis:**',
    `Total: ${tokens.length} tokens`,
    '',
    'By Type:',
    groupSummary,
    '',
    'Examples:',
    examples,
    tokens.length > 6 ? `... and ${tokens.length - 6} more` : '',
    '',
    '💡 *Tokens are the building blocks. Each represents a meaningful unit of code.*'
  ].join('\n');
};

/**
 * Build semantic response
 */
const buildSemanticResponse = (semantic) => {
  if (!semantic) return 'No semantic analysis available yet.';
  const status = semantic.valid ? '✅ Valid' : '❌ Invalid';
  const reason = semantic.message || 'No additional details.';
  return [
    '🔍 **Semantic Analysis:**',
    `Status: ${status}`,
    `Details: ${reason}`,
    '',
    '💡 *Semantic analysis checks if your code is logically correct (types, scope, operations).*'
  ].join('\n');
};

/**
 * Build TAC response with explanation
 */
const buildTacResponse = (tac) => {
  if (!tac || tac.length === 0) return 'No TAC (Three-Address Code) available yet.';
  
  const preview = tac.slice(0, 5).map((line, i) => `  ${i + 1}. ${line}`).join('\n');
  return [
    '⚙️ **Three-Address Code (TAC):**',
    `Instructions: ${tac.length}`,
    '',
    'Instructions:',
    preview,
    tac.length > 5 ? `... and ${tac.length - 5} more instructions` : '',
    '',
    '💡 *TAC is intermediate code. Each instruction has at most 3 operands, ready for optimization.*'
  ].join('\n');
};

/**
 * Main response handler with fuzzy matching and Q&A
 */
const createBotResponse = (question, compilerData) => {
  const text = question.trim().toLowerCase();
  
  // Try fuzzy match against all keywords
  const matchedKeyword = fuzzyMatch(text, allKeywords, 0.65);
  
  if (matchedKeyword) {
    // Check if it's a data query (ast, tokens, semantic, tac)
    if (text.includes('ast') || text.includes('tree') || text.includes('structure')) {
      return buildAstResponse(compilerData?.ast);
    }
    if (text.includes('token')) {
      return buildTokensResponse(compilerData?.tokens);
    }
    if (text.includes('semantic')) {
      return buildSemanticResponse(compilerData?.semantic);
    }
    if (text.includes('tac') || text.includes('code')) {
      return buildTacResponse(compilerData?.tac);
    }
    
    // Otherwise, return concept explanation
    const concept = getConceptExplanation(matchedKeyword);
    if (concept) {
      return [
        `📚 **${concept.category}:**`,
        concept.explanation,
        '',
        `Example: ${concept.example}`,
        '',
        '💡 *Ask about your code results (AST, tokens, TAC) to see real examples.*'
      ].join('\n');
    }
  }
  
  // Comprehensive explanation for "explain" or "what is" questions
  if (text.includes('explain') || text.includes('what is') || text.includes('how does')) {
    return [
      '📖 **Compiler Phases Overview:**',
      '',
      '1️⃣ **Lexical**: Breaks code into tokens (keywords, operators, numbers)',
      '2️⃣ **Syntax**: Builds AST showing code structure',
      '3️⃣ **Semantic**: Validates types and logic',
      '4️⃣ **Code Gen**: Generates intermediate code (TAC)',
      '5️⃣ **Optimization**: Improves efficiency',
      '6️⃣ **Target**: Generates machine code',
      '',
      'Try: "Show me tokens", "Explain AST", "What\'s semantic analysis?"'
    ].join('\n');
  }
  
  // Full pipeline explanation
  if (text.includes('expression') || text.includes('what does')) {
    const phase = compilerData?.analysis || {};
    return [
      '🔄 **Your Expression Compilation:**',
      '',
      phase.lexical_explanation ? `📝 Lexical: ${phase.lexical_explanation}` : '',
      phase.syntax_explanation ? `🌳 Syntax: ${phase.syntax_explanation}` : '',
      phase.semantic_explanation ? `✅ Semantic: ${phase.semantic_explanation}` : '',
      phase.icg_explanation ? `⚙️ Code Gen: ${phase.icg_explanation}` : '',
      '',
      '💡 Ask "Show tokens", "Show AST", or "Show TAC" for specific details!'
    ].filter(Boolean).join('\n');
  }
  
  // Helpful fallback
  return [
    '❓ **I didn\'t quite catch that.** You can ask about:',
    '',
    '• **Concepts**: "What are tokens?", "Explain AST", "What\'s TAC?", "Tell me about semantic analysis"',
    '• **Data**: "Show tokens", "Show AST", "Is it semantically valid?", "Show TAC"',
    '• **General**: "Explain compiler phases", "What does this code do?"',
    '',
    '💡 Type more clearly (e.g., "ast" instead of "ats") and I\'ll help!'
  ].join('\n');
};

/**
 * Main ChatbotPanel Component
 */
const ChatbotPanel = ({ compilerData }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: '👋 Welcome to the Compiler Assistant!\n\nI can help you understand:\n• Tokens & Lexical Analysis\n• AST & Syntax\n• Semantic Analysis\n• TAC (Three-Address Code)\n• And more!\n\nTry asking "What are tokens?" or "Show AST"',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const createMessage = (from, text) => ({
    from,
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  });

  const sendMessage = (e) => {
    if (e) e.preventDefault();
    const text = input.trim();
    if (!text) return;

    setMessages((prev) => [...prev, createMessage('user', text)]);
    setInput('');

    setTimeout(() => {
      const replyText = createBotResponse(text, compilerData);
      setMessages((prev) => [...prev, createMessage('bot', replyText)]);
    }, 300);
  };

  const visibleMessages = useMemo(() => messages, [messages]);

  return (
    <section className="chat-panel" aria-label="Compiler Assistant chat panel">
      <div className="chat-panel-header">Compiler Assistant</div>
      <div className="chat-panel-body" role="log" aria-live="polite">
        {visibleMessages.map((msg, idx) => (
          <div key={`${msg.from}-${idx}`} className={`chat-bubble ${msg.from === 'bot' ? 'bot' : 'user'}`}>
            <div className="chat-bubble-text">{msg.text}</div>
            <div className="chat-bubble-meta">{msg.timestamp}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <form className="chat-panel-input" onSubmit={sendMessage}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about tokens, AST, semantic analysis..."
          aria-label="Ask Compiler Assistant"
        />
        <button type="submit" disabled={!input.trim()}>
          Send
        </button>
      </form>
    </section>
  );
};

export default ChatbotPanel;
