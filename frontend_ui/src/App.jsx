import React, { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Tree from 'react-d3-tree';
import Panel from './components/Panel';
import ChatbotPanel from './components/ChatbotPanel';
import './App.css';

function CompilerPage() {
  const [input, setInput] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleCompile = async () => {
    setLoading(true);
    setError(null);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8000';
      const resp = await fetch(`${backendUrl}/compile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: input }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ detail: 'Unknown backend error' }));
        throw new Error(err.detail || `HTTP ${resp.status}: ${resp.statusText}`);
      }
      const json = await resp.json();
      setData(json);
    } catch (e) {
      if (e.name === 'TypeError' && e.message.includes('fetch')) {
        setError('Cannot connect to backend. Ensure backend is running on port 8000.');
      } else {
        setError(e.message || 'An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatAST = (node) => {
    if (!node || node === 'null') return null;
    return {
      name: `${node.value} (${node.type}, ${node.dataType})`,
      children: [formatAST(node.left), formatAST(node.right)].filter(Boolean),
    };
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Compiler Visualizer</h1>
          <p>Explore lexical, syntax, semantic and code-generation phases in one place.</p>
        </div>
        <span className="version-chip">Beta</span>
      </header>

      <section className="tool-bar">
        <input
          className="code-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='e.g. 2 + 3 or "Hello" + "World"'
          aria-label="Source code input"
        />
        <button className="compile-btn" onClick={handleCompile} disabled={loading || !input.trim()}>
          {loading ? 'Compiling...' : 'Compile'}
        </button>
      </section>

      {error && <div className="status-banner error">{error}</div>}
      {!data && !error && <div className="status-banner hint">Enter an expression and click Compile.</div>}

      {data && (
        <div className="dashboard-grid" role="region" aria-label="Compiler rows and assistant">
          <div className="compiler-panel">
            <main className="data-grid" aria-label="Compiler stages">
              <Panel title="[PHASE 1] Lexical Analysis" explanation={data.analysis?.lexical_explanation}>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.tokens?.map((t, i) => (
                        <tr key={i}>
                          <td>{t.type}</td>
                          <td>{t.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Panel>

              <Panel title="[PHASE 2] Syntax Analysis (AST)" explanation={data.analysis?.syntax_explanation}>
                <div className="ast-wrapper">
                  {data.ast ? <Tree data={formatAST(data.ast)} orientation="vertical" translate={{ x: 300, y: 20 }} zoomable /> : <em>No AST generated</em>}
                </div>
              </Panel>

              <Panel title="[PHASE 3] Semantic Analysis" explanation={data.analysis?.semantic_explanation}>
                <div className="badge-group">
                  <span className={`status-badge ${data.semantic?.valid ? 'valid' : 'invalid'}`}>
                    {data.semantic?.valid ? 'Valid ✔️' : 'Invalid ❌'}
                  </span>
                </div>
              </Panel>

              <Panel title="[PHASE 4] Intermediate Code (TAC)" explanation={data.analysis?.icg_explanation}>
                <ul className="labeled-list">{data.tac?.map((line, i) => <li key={i}>{line}</li>)}</ul>
              </Panel>

              <Panel title="[PHASE 5] Optimization" explanation={data.analysis?.optimization_explanation}>
                <ul className="labeled-list">{data.optimized?.map((line, i) => <li key={i}>{line}</li>)}</ul>
              </Panel>

              <Panel title="[PHASE 6] Target Code (MIPS)" explanation={data.analysis?.mips_explanation}>
                <ul className="labeled-list">{data.mips?.map((line, i) => <li key={i}>{line}</li>)}</ul>
              </Panel>
            </main>
          </div>

          <div className="assistant-panel">
            <ChatbotPanel compilerData={data} />
          </div>
        </div>
      )}
    </div>
  );
}

function HomePage() {
  return (
    <div className="home-page">
      <h2>Welcome to MiniCompiler</h2>
      <p>Use the compiler visualizer to explore how expressions are transformed through each compilation phase.</p>
      <Link to="/compiler" className="compile-btn">Go to Compiler</Link>
    </div>
  );
}

function App() {
  return (
    <div>
      <nav className="main-nav">
        <Link to="/">Home</Link>
        <Link to="/compiler">Compiler</Link>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/compiler" element={<CompilerPage />} />
      </Routes>
    </div>
  );
}

export default App;
