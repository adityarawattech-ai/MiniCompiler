import React from 'react';
import './Controls.css';

const Controls = ({ input, setInput, onCompile, loading, error, stepMode, setStepMode, onNextStep }) => {
  const samples = [
    '2 + 3',
    '"Hello" + "World"',
    '5 * (2 + 3)'
  ];

  const handleSampleSelect = (sample) => {
    setInput(sample);
  };

  return (
    <div className="controls">
      <div className="input-section">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Try: 2 + 3, "Hello" + "World", 5 * (2 + 1)'
          className="code-input"
        />
        <select onChange={(e) => handleSampleSelect(e.target.value)} className="sample-select">
          <option value="">Select Sample</option>
          {samples.map((sample, i) => (
            <option key={i} value={sample}>{sample}</option>
          ))}
        </select>
        <button onClick={onCompile} disabled={loading} className="compile-btn">
          {loading ? 'COMPILING...' : 'COMPILE'}
        </button>
      </div>
      <div className="mode-section">
        <label>
          <input
            type="checkbox"
            checked={stepMode}
            onChange={(e) => setStepMode(e.target.checked)}
          />
          Step Mode
        </label>
        {stepMode && (
          <button onClick={onNextStep} className="next-step-btn">
            Next Step
          </button>
        )}
      </div>
      {error && <div className="error-msg">{error}</div>}
    </div>
  );
};

export default Controls;