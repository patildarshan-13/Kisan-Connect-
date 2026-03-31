import React, { useState, useEffect, useRef } from 'react';
import { apiClient } from '../context/AuthContext';
import { Send, Loader2, MessageCircle, Plus, Leaf, Clock } from 'lucide-react';

export default function ChatInterface() {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState('');
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const fetchSessions = async () => {
    setLoadingSessions(true);
    try {
      const { data } = await apiClient.get('/api/chat/sessions');
      setSessions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const loadSession = async (sessionId) => {
    setCurrentSession(sessionId);
    try {
      const { data } = await apiClient.get(`/api/chat/messages/${sessionId}`);
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  const startNewSession = () => {
    setCurrentSession('');
    setMessages([]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg, created_at: new Date().toISOString() }]);
    setLoading(true);
    try {
      const { data } = await apiClient.post('/api/chat', { message: userMsg, session_id: currentSession });
      if (!currentSession) setCurrentSession(data.session_id);
      setMessages(prev => [...prev, { role: 'assistant', content: data.response, created_at: new Date().toISOString() }]);
      fetchSessions();
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', created_at: new Date().toISOString() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pt-16" data-testid="chat-page">
      <div className="max-w-7xl mx-auto flex h-[calc(100vh-64px)]">
        {/* Sidebar */}
        <div className="hidden md:flex flex-col w-72 bg-white border-r border-border" data-testid="chat-sidebar">
          <div className="p-4 border-b border-border">
            <button onClick={startNewSession} data-testid="new-chat-button"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary-hover transition-all">
              <Plus className="w-4 h-4" /> New Chat
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {loadingSessions ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="w-8 h-8 text-[#5C6B68]/30 mx-auto mb-2" />
                <p className="text-xs text-[#5C6B68]">No conversations yet</p>
              </div>
            ) : sessions.map(s => (
              <button key={s.session_id} onClick={() => loadSession(s.session_id)}
                data-testid={`session-${s.session_id}`}
                className={`w-full text-left p-3 rounded-xl text-sm transition-all ${
                  currentSession === s.session_id ? 'bg-primary/10 text-primary' : 'text-[#5C6B68] hover:bg-background'
                }`}>
                <p className="font-medium truncate">{s.last_message?.slice(0, 40) || 'Chat'}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" />
                  <span className="text-xs opacity-70">{new Date(s.created_at).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Chat header */}
          <div className="px-6 py-4 border-b border-border bg-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Leaf className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-sm text-[#1B2624]">KisanConnect AI</h2>
              <p className="text-xs text-[#5C6B68]">Your farming expert assistant</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4" style={{ background: '#F2F4F0' }} data-testid="chat-messages">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center" data-testid="chat-empty-state">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                  <MessageCircle className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-[#1B2624] mb-2">Ask me anything about farming!</h3>
                <p className="text-sm text-[#5C6B68] max-w-md">I can help with crop planning, pest management, weather advice, government schemes, and much more.</p>
                <div className="flex flex-wrap gap-2 mt-6 justify-center">
                  {['Best crops for monsoon?', 'How to improve soil health?', 'Organic pest control tips'].map(q => (
                    <button key={q} onClick={() => { setInput(q); }} data-testid={`suggestion-${q.slice(0,10)}`}
                      className="px-4 py-2 rounded-xl bg-white border border-border text-sm font-medium text-[#5C6B68] hover:border-primary hover:text-primary transition-all">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`} data-testid={`message-${i}`}>
                <div className={`max-w-[80%] px-4 py-3 ${m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}`}>
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  <p className={`text-[10px] mt-1 ${m.role === 'user' ? 'text-white/60' : 'text-[#5C6B68]/60'}`}>
                    {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start" data-testid="chat-loading">
                <div className="chat-bubble-ai px-4 py-3 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  <span className="text-sm text-[#5C6B68]">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="px-6 py-4 border-t border-border bg-white" data-testid="chat-input-form">
            <div className="flex items-center gap-3">
              <input type="text" value={input} onChange={e => setInput(e.target.value)} disabled={loading}
                data-testid="chat-input"
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-background text-sm font-medium text-[#1B2624] placeholder:text-[#5C6B68]/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="Ask about crops, fertilizers, pests, weather..." />
              <button type="submit" disabled={loading || !input.trim()} data-testid="chat-send-button"
                className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-hover transition-all disabled:opacity-40">
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
