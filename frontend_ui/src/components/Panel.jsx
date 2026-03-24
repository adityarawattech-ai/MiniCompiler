import React from 'react';
import './Panel.css';

const Panel = ({ title, children, explanation }) => {
  return (
    <div className="panel">
      <h3 className="panel-title">{title}</h3>
      <div className="panel-content">{children}</div>
      {explanation && <div className="panel-explanation">{explanation}</div>}
    </div>
  );
};

export default Panel;