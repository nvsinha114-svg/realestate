import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { aiApi } from '../../services/api';
import { MessageSquare, Sparkles, Send, User, Bot, Loader2 } from 'lucide-react';

const AiChat = () => {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get('id');

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: propertyId
        ? `Hello! I am your AuraReal AI Copilot. I see you are inquiring about property ID #${propertyId}. How can I assist with valuation, ROI, or document queries?`
        : 'Hello! I am your AuraReal AI Copilot. Ask me anything about real estate market yields, legal deed checks, or listing advice!',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const response = await aiApi.chat({ prompt: userMsg });
      const botReply = response.reply || response.response || 'I have analyzed your query based on current marketplace data.';
      setMessages((prev) => [...prev, { sender: 'bot', text: botReply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Apologies, I encountered an issue connecting to the AI service: ' + err.message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center">
            <MessageSquare className="mr-3 h-7 w-7 text-primary-600" />
            AI Real Estate Copilot
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
            Interactive real estate assistant for valuation advice, ROI formulas, and contract questions.
          </p>
        </div>

        <span className="hidden sm:inline-flex items-center space-x-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-700 border border-primary-100">
          <Sparkles className="h-3.5 w-3.5 text-primary-500" />
          <span>Active Session</span>
        </span>
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl glass-card shadow-soft overflow-hidden flex flex-col h-[600px] border border-white/70">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start space-x-3 max-w-[85%] ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-2xl shrink-0 shadow-xs ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white'
                    : 'bg-primary-600 text-white'
                }`}
              >
                {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div
                className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white/90 text-slate-800 border border-slate-200/80 shadow-xs'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex items-center space-x-3 max-w-[85%]">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-600 text-white shrink-0 shadow-xs">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl bg-white/90 p-4 border border-slate-200/80 shadow-xs text-xs text-slate-500 flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary-600" />
                <span>Copilot is formulating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-4 bg-white/60 border-t border-slate-200/60 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about rental yields, document risk, or market price..."
            className="flex-1 rounded-2xl border border-slate-250/80 bg-white/90 py-3 px-4 text-xs sm:text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-primary py-3 px-5 text-xs font-bold rounded-2xl shadow-md"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiChat;
