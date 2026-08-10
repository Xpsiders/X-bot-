import { useState, useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import axios from 'axios';
import './App.css';
import AnimatedBackground from './components/AnimatedBackground';

<div className="app">
  <AnimatedBackground />
   <div className="chat-container">
</div>
</div>


interface Message {
  id: number;
  role: string;
  content: string;
  timestamp: string;
}

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    // Add user message to UI immediately
    const tempUserMsg: Message = {
      id: Date.now(),
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMsg]);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/chatbot/chat/', {
        message: userMessage,
        conversation_id: conversationId
      });

      // Set conversation ID if first message
      if (!conversationId) {
        setConversationId(response.data.conversation_id);
      }

      // Add AI response
      const aiMessage: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: Message = {
        id: Date.now() + 1,
        role: 'assistant',
        content: 'Sorry, something went wrong. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chat-header">
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
    <div className="logo">
      <span className="logo-text">X</span>
    </div>
    <div>
      <h1>X-Bot</h1>
      <p>Powered by Hugging Face AI</p>
    </div>

    </div>

          <div className="messages-container">
          {messages.length === 0 && (
            <div className="empty-state">
              <h2>Start a conversation</h2>
              <p>Ask me anything!</p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`message ${message.role === 'user' ? 'user-message' : 'ai-message'}`}
            >
              <div className="message-content">
                {message.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="message ai-message">
              <div className="message-content">
                <Loader2 className="spinner" size={20} />
                <span>Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            disabled={loading}
          />
          <button onClick={sendMessage} disabled={loading || !input.trim()}>
            <Send size={20} />
          </button>
        </div>
      </div>
  );
}

export default App;