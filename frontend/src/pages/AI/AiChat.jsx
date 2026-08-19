import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingsApi, aiApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Send, Sparkles, User, Building, HelpCircle } from 'lucide-react';

const AiChat = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedId = searchParams.get('id');

  const [listings, setListings] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: `Hello ${user?.username || 'there'}! I am your AuraReal AI assistant. How can I help you analyze property yields or documents today?`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const data = await listingsApi.getAll();
        const list = Array.isArray(data) ? data : (data.listings || []);
        setListings(list);
        if (preselectedId) {
          setSelectedId(preselectedId);
        } else if (list.length > 0) {
          setSelectedId(list[0].id.toString());
        }
      } catch (e) {
        console.error('Error fetching listings', e);
      }
    };
    fetchListings();
  }, [preselectedId]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend) => {
    const messageText = textToSend || inputMessage;
    if (!messageText.trim()) return;

    // Add user message to state
    const userMsg = { sender: 'user', text: messageText };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const payload = {
        message: messageText,
        contextListingIds: selectedId ? [parseInt(selectedId)] : []
      };

      const response = await aiApi.chat(payload);
      
      const aiMsg = {
        sender: 'ai',
        text: response.response || response,
        suggestedActions: response.suggestedActions || []
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: 'Error contacting AI assistant: ' + err.message
      }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestedQuestions = [
    "Which property has the best rental yield?",
    "Explain the investment risks of this property.",
    "Is this property fully furnished?",
    "Should I buy or rent this property?"
  ];

  return (
    <div className="h-[calc(100vh-10rem)] flex flex-col border border-gray-150 rounded-3xl bg-white shadow-sm overflow-hidden animate-fade-in">
      {/* Chat header */}
      <div className="border-b border-gray-100 p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-sm">AI Real Estate Co-pilot</h3>
            <p className="text-[10px] text-gray-400">Contextual property advice workspace</p>
          </div>
        </div>

        {/* Property Context selector */}
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[11px] font-semibold text-gray-500 flex items-center">
            <Building className="mr-1 h-3.5 w-3.5" /> Context Listing:
          </span>
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="rounded-lg border border-gray-250 py-1.5 px-3 text-xs font-semibold text-gray-700 outline-none"
          >
            <option value="">-- No Context --</option>
            {listings.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/20">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Avatar icon */}
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                msg.sender === 'user' 
                  ? 'bg-primary-600 text-white' 
                  : 'bg-white border border-gray-200 text-indigo-600 shadow-sm'
              }`}>
                {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>

              {/* Message text */}
              <div className="space-y-3">
                <div className={`rounded-2xl px-4 py-2.5 text-xs md:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-50'
                    : 'bg-white border border-gray-150 text-gray-700 shadow-sm'
                }`}>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>

                {/* Suggested actions list */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.suggestedActions.map((act, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendMessage(act)}
                        className="rounded-full border border-primary-200 bg-primary-50/30 px-3 py-1 text-[10px] font-semibold text-primary-600 hover:bg-primary-50 transition"
                      >
                        {act}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex gap-3 items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-gray-200 text-indigo-600 shadow-sm">
                <Sparkles className="h-4 w-4 animate-spin text-primary-500" />
              </div>
              <div className="flex space-x-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Questions quick panel */}
      {messages.length === 1 && (
        <div className="px-4 py-3 border-t border-gray-100 flex flex-wrap gap-2 bg-slate-50/20">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(q)}
              className="inline-flex items-center rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition font-medium"
            >
              <HelpCircle className="mr-1 h-3.5 w-3.5 text-gray-400" />
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Input panel */}
      <div className="border-t border-gray-100 p-4 bg-white">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your real estate question here..."
            className="flex-1 rounded-xl border border-gray-200 py-3 px-4 text-sm outline-none focus:border-primary-500"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={loading || !inputMessage.trim()}
            className="rounded-xl bg-primary-600 p-3 text-white shadow-md shadow-primary-50 hover:bg-primary-700 disabled:opacity-50 transition shrink-0"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiChat;
