'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { systemPrompt, starterMessages, suggestedPrompts, API_ENDPOINT, API_MODEL } from '@/lib/data';
import ChatBubble from '@/lib/components/ChatBubble';
import TypingIndicator from '@/lib/components/TypingIndicator';
import SuggestedPrompts from '@/lib/components/SuggestedPrompts';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'system' as const, content: systemPrompt },
    ...starterMessages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Clean system message from display (show only user/assistant)
  const displayMessages = messages.filter((m) => m.role !== 'system');

  const sendMessage = useCallback(
    async (text: string) => {
      if (!text.trim() || loading) return;
      const userMsg: Message = { role: 'user', content: text };
      setMessages((prev) => [...prev, userMsg]);
      setInput('');
      setLoading(true);

      // Build conversation history for API (include system prompt)
      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.slice(1).map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: text },
      ];

      try {
        const res = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: API_MODEL,
            messages: apiMessages,
          }),
        });
        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content;
        if (reply) {
          setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
        } else {
          throw new Error('Empty reply');
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [messages, loading]
  );

  const handleSend = () => {
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([
      { role: 'system', content: systemPrompt },
      ...starterMessages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
    ]);
    setInput('');
    setLoading(false);
  };

  const regenerateLast = () => {
    const lastUserIndex = messages.map((m, i) => (m.role === 'user' ? i : -1)).filter((i) => i !== -1).pop();
    if (lastUserIndex !== undefined && lastUserIndex >= 0) {
      const lastUserMessage = messages[lastUserIndex];
      setMessages((prev) => prev.slice(0, lastUserIndex + 1)); // remove assistant replies after
      sendMessage(lastUserMessage.content);
    }
  };

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'bg-gray-800 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
            CT
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">CryptoTax Advisor</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
              Your conversational crypto tax assistant
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDarkMode((d) => !d)}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            aria-label="Toggle dark mode"
          >
            {darkMode ? (
              <svg className="w-5 h-5 fill-yellow-400" viewBox="0 0 20 20">
                <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
              </svg>
            ) : (
              <svg className="w-5 h-5 fill-gray-500" viewBox="0 0 20 20">
                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
              </svg>
            )}
          </button>
          <button
            onClick={clearChat}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            aria-label="Clear chat"
          >
            <svg className="w-5 h-5 fill-gray-500 dark:fill-gray-400" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {displayMessages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={endRef} />
      </div>

      {/* Suggested prompts + Input */}
      <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
        {!loading && displayMessages.length <= starterMessages.length && (
          <SuggestedPrompts prompts={suggestedPrompts} onClick={(text) => sendMessage(text)} />
        )}
        <div className="flex items-center gap-2 mt-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your crypto taxes..."
            className="flex-1 px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent text-sm"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`px-4 py-2 rounded-full font-medium text-sm transition ${
              loading || !input.trim()
                ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow'
            }`}
          >
            Send
          </button>
          {displayMessages.length > starterMessages.length + 1 && (
            <button
              onClick={regenerateLast}
              disabled={loading}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              aria-label="Regenerate last reply"
            >
              <svg className="w-5 h-5 fill-gray-500 dark:fill-gray-400" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
