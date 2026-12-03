import React, { useRef, useState, useEffect } from 'react';

const MessageInput = ({ onSend, disabled }) => {
  const [message, setMessage] = useState('');
  const [image, setImage] = useState(null);
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);

  const handleInput = (e) => {
    setMessage(e.target.value);
  };
  
  useEffect(() => {
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSend = () => {
    if (!message.trim() && !image) return;
    onSend(message, image);
    setMessage('');
    setImage(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={{ padding: '0 20px 20px 20px' }}>
      {image && (
        <div style={{ marginBottom: '12px', fontSize: '0.9rem', color: 'var(--accent)', display: 'flex', alignItems: 'center' }}>
          <span style={{background: 'rgba(59, 130, 246, 0.1)', padding: '6px 12px', borderRadius: '12px'}}>
             📎 {image.name} 
             <button style={{ marginLeft: '10px', color: '#ef4444', fontWeight: 'bold' }} onClick={() => setImage(null)}>×</button>
          </span>
        </div>
      )}
      <div className="glass-pill" style={{ 
        display: 'flex', 
        alignItems: 'flex-end',
        padding: '12px 16px',
        background: 'var(--panel-bg)'
      }}>
        <button 
          onClick={() => fileInputRef.current?.click()}
          style={{ padding: '10px', opacity: 0.8, borderRadius: '50%' }}
          title="Attach Image"
          className="hover:bg-gray-100"
        >
          📎
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={(e) => setImage(e.target.files[0])} 
          accept="image/*" 
          style={{ display: 'none' }} 
        />
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleInput}
          onKeyDown={onKeyDown}
          placeholder="Send a message..."
          disabled={disabled}
          rows={1}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            resize: 'none',
            padding: '10px 12px',
            maxHeight: '200px',
            fontSize: '1.05rem',
            lineHeight: '1.5'
          }}
        />
        <button 
          onClick={handleSend}
          disabled={disabled || (!message.trim() && !image)}
          style={{
            padding: '10px 24px',
            background: disabled || (!message.trim() && !image) ? 'rgba(255,255,255,0.1)' : 'var(--accent)',
            color: disabled || (!message.trim() && !image) ? 'var(--text-muted)' : '#fff',
            borderRadius: '24px',
            fontWeight: '600',
            transition: 'all 0.3s'
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
