import React from 'react';
import './TokenList.css';

const TokenList = ({ tokens }) => {
  const getTokenColor = (type) => {
    switch (type) {
      case 'NUMBER': return '#007bff';
      case 'STRING': return '#ff69b4';
      case 'PLUS': case 'MINUS': case 'MUL': case 'DIV': return '#ffff00';
      case 'IDENTIFIER': return '#00ff41';
      default: return '#888';
    }
  };

  return (
    <table className="token-table">
      <thead>
        <tr>
          <th>Type</th>
          <th>Value</th>
        </tr>
      </thead>
      <tbody>
        {tokens?.map((token, i) => (
          <tr key={i}>
            <td>{token.type}</td>
            <td style={{ color: getTokenColor(token.type) }}>{token.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default TokenList;