import React from 'react';

const Sidebar = ({ history, activeChatId, onSelectChat, onNewChat }) => {
  return (
    <div className="glass-panel" style={{ width: '300px', display: 'flex', flexDirection: 'column', height: '100%', borderRight: '1px solid var(--border-color)' }}>
      <div style={{ padding: '20px' }}>
        <button 
          onClick={onNewChat}
          className="glass-pill"
          style={{ width: '100%', padding: '12px', fontSize: '1rem', fontWeight: '600' }}
        >
          + New Chat
        </button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {history.map((chat) => (
          <div 
            key={chat._id} 
            onClick={() => onSelectChat(chat._id)}
            style={{ 
              padding: '15px 20px', 
              cursor: 'pointer',
              background: chat._id === activeChatId ? 'rgba(255,255,255,0.1)' : 'transparent',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              transition: 'background 0.2s',
              color: chat._id === activeChatId ? '#fff' : 'var(--text-muted)'
            }}
          >
            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {chat.title}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
