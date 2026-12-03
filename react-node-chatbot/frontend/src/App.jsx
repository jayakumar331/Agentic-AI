import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import MessageInput from './components/MessageInput';
import ModelSelector from './components/ModelSelector';
import { fetchHistory, fetchMessages, API_URL } from './api';

function App() {
  const [history, setHistory] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [model, setModel] = useState('gpt-4o');
  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await fetchHistory();
      if (Array.isArray(data)) setHistory(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectChat = async (id) => {
    setActiveChatId(id);
    try {
      const data = await fetchMessages(id);
      if (Array.isArray(data)) setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setMessages([]);
  };

  const handleSend = async (text, imageFile) => {
    const formData = new FormData();
    formData.append('message', text);
    formData.append('model', model);
    if (activeChatId) {
      formData.append('conversationId', activeChatId);
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    // Optimistically add user text to UI (we don't show the physical image in UI besides placeholder on reload per PRD)
    const newMessageObj = {
      role: 'user',
      content: text,
      hasImage: !!imageFile,
    };
    
    setMessages((prev) => [...prev, newMessageObj]);
    setIsStreaming(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        body: formData,
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');

      let assistantMessage = '';
      let isFirstChunk = true;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunkStr = decoder.decode(value, { stream: true });
        const events = chunkStr.split('\n\n');
        
        for (const ev of events) {
          if (ev.startsWith('data: ')) {
            const dataStr = ev.substring(6);
            if (dataStr === '[DONE]') break;
            
            try {
              const data = JSON.parse(dataStr);
              if (data.conversationId) {
                setActiveChatId(data.conversationId);
              }
              if (data.chunk) {
                assistantMessage += data.chunk;
                setMessages((prev) => {
                  const newMsgs = [...prev];
                  if (isFirstChunk) {
                    newMsgs.push({ role: 'assistant', content: assistantMessage, model });
                    isFirstChunk = false;
                  } else {
                    newMsgs[newMsgs.length - 1].content = assistantMessage;
                  }
                  return newMsgs;
                });
              }
              if (data.error) {
                console.error(data.error);
              }
            } catch (err) {}
          }
        }
      }

      setIsStreaming(false);
      
      // After complete response, refresh history to get the potentially updated AI title!
      loadHistory();
      
    } catch (err) {
      console.error(err);
      setIsStreaming(false);
    }
  };

  return (
    <>
      <Sidebar 
        history={history} 
        activeChatId={activeChatId} 
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
      />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 }}>
          <ModelSelector model={model} setModel={setModel} />
        </div>
        <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', paddingTop: '60px' }}>
          <ChatWindow messages={messages} isStreaming={isStreaming} />
          <MessageInput onSend={handleSend} disabled={isStreaming} />
        </div>
      </div>
    </>
  );
}

export default App;
