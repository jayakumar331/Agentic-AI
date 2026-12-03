import React, { useEffect, useRef } from 'react';

const ChatWindow = ({ messages, isStreaming }) => {
  const endOfMessagesRef = useRef(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: '40px 10%' }}>
      {messages.length === 0 && (
        <div style={{ margin: 'auto', opacity: 0.5, fontSize: '1.2rem' }}>
          What's on your mind?
        </div>
      )}
      
      {messages.map((msg, index) => (
        <div key={index} style={{
          display: 'flex',
          justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
          marginBottom: '24px'
        }}>
          <div className="glass-pill" style={{
            maxWidth: '80%',
            padding: '16px 24px',
            background: msg.role === 'user' ? 'var(--user-msg)' : 'var(--bot-msg)',
            border: msg.role === 'user' ? '1px solid rgba(59, 130, 246, 0.3)' : '1px solid var(--border-color)',
            borderRadius: msg.role === 'user' ? '24px 24px 4px 24px' : '24px 24px 24px 4px'
          }}>
            {msg.hasImage && (
              <div style={{ 
                marginBottom: '12px', 
                padding: '12px', 
                background: 'rgba(0,0,0,0.3)', 
                borderRadius: '8px', 
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.9rem',
                color: 'var(--text-muted)'
              }}>
                📷 Image attached
              </div>
            )}
            <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '1rem' }}>
              {msg.content}
            </div>
          </div>
        </div>
      ))}
      
      {isStreaming && (
        <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: '24px' }}>
          <div className="glass-pill" style={{ 
            padding: '16px 24px', 
            background: 'var(--bot-msg)', 
            borderRadius: '24px 24px 24px 4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
             <div style={{width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite'}}></div>
             <div style={{width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite 0.2s'}}></div>
             <div style={{width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-muted)', animation: 'pulse 1.5s infinite 0.4s'}}></div>
          </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ChatWindow;
