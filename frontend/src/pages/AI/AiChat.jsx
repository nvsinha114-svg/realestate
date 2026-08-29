import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { aiApi } from '../../services/api';
import { MessageSquare, Sparkles, Send, User, Bot, Loader2, RefreshCw, AlertCircle } from 'lucide-react';

const AiChat = () => {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get('id');

  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: propertyId
        ? `Hello! I am your AuraReal AI Copilot. I see you are inquiring about property ID #${propertyId}. How can I assist with valuation, ROI, or document queries?`
        : 'Hello! I am your AuraReal AI Copilot. Ask me anything about real estate market yields, legal deed checks, or listing advice!',
      suggestedActions: [
        'Calculate estimated rental yields',
        'Check title deed risk factors',
        'Analyze property ROI benchmarks'
      ]
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastFailedMessage, setLastFailedMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (userMsgText) => {
    const textToSend = userMsgText || input;
    if (!textToSend.trim() || loading) return;

    setInput('');
    setErrorMessage('');
    setLastFailedMessage('');
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setLoading(true);

    try {
      // POST /api/ai/chat -> AiChatRequestDto: { message, contextListingIds }
      const contextIds = propertyId ? [Number(propertyId)] : [];
      const response = await aiApi.chat({
        message: textToSend,
        contextListingIds: contextIds,
      });

      // Response DTO: AiChatResponseDto { response, suggestedActions }
      const botReply = response.response || response.reply || 'I have analyzed your query based on current marketplace data.';
      const actions = response.suggestedActions || [];

      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: botReply, suggestedActions: actions },
      ]);
    } catch (err) {
      setLastFailedMessage(textToSend);
      setErrorMessage(err.message || 'AI Copilot encountered an issue formulating response.');
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: `⚠️ ${err.message || 'AI request failed. Please verify your connection or sign in.'}`,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleRetry = () => {
    if (lastFailedMessage) {
      handleSend(lastFailedMessage);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight flex items-center">
            <MessageSquare className="mr-3 h-7 w-7 text-purple-400" />
            AI Real Estate Copilot
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
            Interactive real estate assistant for valuation advice, ROI formulas, and contract questions.
          </p>
        </div>

        <span className="hidden sm:inline-flex items-center space-x-1.5 rounded-full bg-purple-500/20 px-3.5 py-1 text-xs font-bold text-purple-300 border border-purple-500/30 shadow-glow-purple">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          <span>Gemini LLM Active</span>
        </span>
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl glass-card-dark shadow-soft-lg overflow-hidden flex flex-col h-[600px] border border-slate-700/50">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start space-x-3 max-w-[85%] ${
                msg.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-2xl shrink-0 shadow-md ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                    : msg.isError
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    : 'bg-purple-600 text-white shadow-glow-purple'
                }`}
              >
                {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Message Bubble */}
              <div className="space-y-2">
                <div
                  className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-cyan-500/15 text-slate-100 border border-cyan-500/30 shadow-sm'
                      : msg.isError
                      ? 'bg-rose-500/10 text-rose-300 border border-rose-500/30'
                      : 'bg-slate-800/80 text-slate-100 border border-slate-700/60 shadow-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Suggested Action Chips */}
                {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.suggestedActions.map((action, actionIdx) => (
                      <button
                        key={actionIdx}
                        type="button"
                        onClick={() => handleSend(action)}
                        className="rounded-xl bg-navy-900/90 border border-purple-500/30 px-3 py-1 text-[11px] font-bold text-purple-300 hover:bg-purple-500/20 transition shadow-xs"
                      >
                        ⚡ {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Thinking / Loading State */}
          {loading && (
            <div className="flex items-center space-x-3 max-w-[85%] animate-fadeIn">
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-purple-600 text-white shrink-0 shadow-glow-purple">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl bg-slate-800/80 p-4 border border-slate-700/60 text-xs text-slate-300 flex items-center space-x-2.5">
                <Loader2 className="h-4 w-4 animate-spin text-purple-400" />
                <span>AuraReal Copilot is thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error Retry Bar */}
        {errorMessage && lastFailedMessage && (
          <div className="bg-rose-950/40 border-t border-rose-500/30 px-4 py-2 flex items-center justify-between text-xs text-rose-300">
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-rose-400" />
              <span>Last request failed.</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center text-xs font-bold text-rose-400 hover:underline"
            >
              <RefreshCw className="mr-1 h-3.5 w-3.5" />
              Retry Message
            </button>
          </div>
        )}

        {/* Input Bar */}
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-4 bg-navy-950/80 border-t border-slate-700/50 flex gap-3">
          <textarea
            ref={textareaRef}
            rows="1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about rental yield, document risk, or property price... (Enter to send, Shift+Enter for newline)"
            className="flex-1 input-dark py-3 px-4 text-xs sm:text-sm resize-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-purple py-3 px-5 text-xs font-bold rounded-2xl shadow-glow-purple shrink-0"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AiChat;
