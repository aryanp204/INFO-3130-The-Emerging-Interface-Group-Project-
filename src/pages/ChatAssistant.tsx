import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { AppLayout } from '../components/layout/AppLayout';
import { useAccessibility } from '../context/AccessibilityContext';
import { useBanking } from '../context/BankingContext';
import { SUGGESTED_CHAT_QUESTIONS } from '../services/chatService';
import './ChatAssistant.css';

export function ChatAssistant() {
  const {
    chatMessages,
    addUserChatMessage,
    generateAndAddAssistantReply,
    sendChatMessage,
    clearChatMessages,
  } = useBanking();
  const { preferences } = useAccessibility();

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const threadRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (threadRef.current) {
      threadRef.current.scrollTop = threadRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current !== null) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const triggerSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    setInputValue('');

    if (preferences.reducedMotion) {
      sendChatMessage(trimmed);
      return;
    }

    addUserChatMessage(trimmed);
    setIsTyping(true);
    typingTimerRef.current = window.setTimeout(() => {
      generateAndAddAssistantReply(trimmed);
      setIsTyping(false);
    }, 320);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSend(inputValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      triggerSend(inputValue);
    }
  };

  return (
    <AppLayout pageTitle="NOVA Assist" breadcrumbLabel="NOVA Assist">
      <div className="chat-page">
        <div className="page-header-row desktop-only">
          <div>
            <h1 className="page-title">A little guidance goes a long way.</h1>
            <p className="page-subtitle">
              Ask NOVA Assist about spending, balances, investments, or transfers.
            </p>
          </div>
        </div>

        <h1 className="sr-only mobile-only">NOVA Assist Virtual Assistant</h1>

        <div className="chat-layout-grid">
          {/* Chat Thread Panel */}
          <section className="card chat-panel" aria-label="NOVA Assist conversation">
            <header className="chat-panel-header">
              <div className="chat-assistant-identity">
                <div className="chat-avatar-badge" aria-hidden="true">
                  <MessageSquare size={18} />
                </div>
                <div>
                  <h2 className="chat-assistant-name">NOVA Assist</h2>
                  <p className="chat-assistant-status">
                    <span className="chat-online-dot" aria-hidden="true" />
                    <span>Online · Virtual assistant</span>
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={clearChatMessages}
              >
                <Trash2 size={14} aria-hidden="true" />
                <span>Clear chat</span>
              </Button>
            </header>

            <div
              ref={threadRef}
              className="chat-thread"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-label="Messages"
            >
              <div className="chat-date-divider">
                <span>TODAY · DECEMBER 7</span>
              </div>

              {chatMessages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`chat-message-group ${isUser ? 'is-user' : 'is-assistant'}`}
                  >
                    <div
                      className={`chat-bubble ${isUser ? 'chat-bubble-user' : 'chat-bubble-assistant'}`}
                    >
                      <p>{msg.text}</p>

                      {msg.links && msg.links.length > 0 && (
                        <div className="chat-bubble-links">
                          {msg.links.map((link) => (
                            <Link key={link.to + link.label} to={link.to} className="chat-inline-link">
                              <span>{link.label}</span>
                              <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    {msg.highlightCard && (
                      <div className="card-mint chat-progress-card">
                        <span className="eyebrow eyebrow-success">
                          {msg.highlightCard.eyebrow}
                        </span>
                        <p>{msg.highlightCard.body}</p>
                        {msg.highlightCard.link && (
                          <Link
                            to={msg.highlightCard.link.to}
                            className="inline-action-link inline-action-link-success"
                          >
                            {msg.highlightCard.link.label}
                          </Link>
                        )}
                      </div>
                    )}

                    <span className="chat-timestamp">
                      {isUser ? 'You' : 'NOVA Assist'} · {msg.timestamp}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="chat-message-group is-assistant">
                  <div className="chat-bubble chat-bubble-assistant chat-typing-bubble">
                    <span>NOVA Assist is typing…</span>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Quick Suggested Questions */}
            <div className="chat-mobile-chips mobile-only" aria-label="Suggested questions">
              {SUGGESTED_CHAT_QUESTIONS.slice(0, 3).map((q) => (
                <button
                  key={q}
                  type="button"
                  className="chat-quick-chip"
                  onClick={() => triggerSend(q)}
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleFormSubmit} className="chat-composer">
              <div className="chat-input-row">
                <label htmlFor="chat-message-input" className="sr-only">
                  Ask NOVA Assist a question
                </label>
                <textarea
                  id="chat-message-input"
                  rows={1}
                  className="chat-textarea"
                  placeholder="Ask NOVA Assist…"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button
                  type="submit"
                  className="chat-send-btn"
                  disabled={!inputValue.trim() || isTyping}
                  aria-label="Send message"
                >
                  <Send size={18} aria-hidden="true" />
                </button>
              </div>
              <p className="chat-security-reminder">
                <ShieldAlert size={13} aria-hidden="true" />
                <span>Never share passwords, PINs or security codes.</span>
              </p>
            </form>
          </section>

          {/* Desktop Right-Side Information Panel (D06) */}
          <aside className="chat-side-panel desktop-only" aria-label="NOVA Assist help and suggestions">
            <div className="card-lavender card-padded chat-guidance-card">
              <span className="eyebrow eyebrow-primary">NOVA&apos;S GUIDANCE</span>
              <h2 className="chat-guidance-title">Clarity in every conversation.</h2>
              <p className="chat-guidance-desc">
                Explore live summaries of your simulated balances, December spending, investments, and transfer steps.
              </p>
            </div>

            <div className="card card-padded chat-suggestions-card">
              <h2 className="section-title">Try asking about:</h2>
              <ul className="chat-suggestions-list">
                {SUGGESTED_CHAT_QUESTIONS.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      className="chat-suggestion-btn"
                      onClick={() => triggerSend(question)}
                    >
                      <span>{question}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card card-padded chat-support-card">
              <div className="chat-support-header">
                <PhoneCall size={16} aria-hidden="true" />
                <h2 className="section-title">Available for questions</h2>
              </div>
              <p className="chat-support-desc">
                NOVA Assist uses local rule-based banking logic with no external AI connections.
              </p>
              <p className="chat-support-meta">
                Simulated member line: <strong>1-800-555-NOVA</strong>
                <br />
                Mon–Fri · 8:00 a.m. – 8:00 p.m. EST
              </p>
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
