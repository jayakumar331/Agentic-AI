import React from 'react';

const ModelSelector = ({ model, setModel }) => {
  return (
    <div style={{ padding: '20px 30px', display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
      <select 
        value={model} 
        onChange={(e) => setModel(e.target.value)}
        className="glass-pill"
        style={{
          background: 'rgba(255,255,255,0.08)',
          color: 'var(--text-main)',
          border: '1px solid var(--border-color)',
          padding: '10px 16px',
          outline: 'none',
          cursor: 'pointer',
          fontSize: '0.95rem',
          fontWeight: '500',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
        }}
      >
        <option value="gpt-4o" style={{ background: '#1e293b' }}>✨ GPT-4o</option>
        <option value="gpt-4o-mini" style={{ background: '#1e293b' }}>⚡ GPT-4o Mini</option>
      </select>
    </div>
  );
};

export default ModelSelector;
