"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { FiMessageCircle, FiX, FiSend, FiChevronDown } from "react-icons/fi";
import { HiSparkles } from "react-icons/hi2";
import { retrieveRelevantChunks } from "@/data/chatbot-knowledge";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const DEVELOPER_NAME = "Ken";

const QUICK_PROMPTS = [
  "What projects has Ken built?",
  "What's Ken's tech stack?",
  "How can I contact Ken?",
];

function formatTime(date: Date) {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content: `Hey! I'm ${DEVELOPER_NAME}'s portfolio AI. Ask me anything about his projects, skills, or how to get in touch.`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();

  const getConversationHistory = () =>
    messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleSend = async (text?: string) => {
    const userMessage = (text || input).trim();
    if (!userMessage || isLoading) return;

    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", content: userMessage, timestamp: new Date() },
    ]);
    setIsLoading(true);

    try {
      const relevantChunks = retrieveRelevantChunks(userMessage, 3);
      const context =
        relevantChunks.length > 0
          ? relevantChunks.join("\n\n---\n\n")
          : "No specific context found. Answer generally based on the portfolio.";

      const systemPrompt = `You are an AI assistant for ${DEVELOPER_NAME}'s developer portfolio.
Your job: answer visitor questions accurately and concisely using the portfolio context below.

Rules:
- Use ONLY the provided context. Don't invent projects, skills, or details not in the context.
- Be conversational and direct. 2-4 sentences max unless a list is needed.
- If the context doesn't cover a question, say: "I don't have details on that — use the contact form to ask ${DEVELOPER_NAME} directly."
- Don't repeat yourself across turns.

PORTFOLIO CONTEXT:
${context}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: systemPrompt,
          messages: [
            ...getConversationHistory(),
            { role: "user", content: userMessage },
          ],
        }),
      });

      const data = await response.json();
      const botReply =
        data.content?.[0]?.text ?? "Sorry, something went wrong. Try again!";
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", content: botReply, timestamp: new Date() },
      ]);
    } catch {
      const relevantChunks = retrieveRelevantChunks(userMessage, 2);
      const fallbackReply =
        relevantChunks.length > 0
          ? relevantChunks[0].split("\n").slice(0, 3).join(" ").trim()
          : `I'm having trouble connecting right now. Please use the contact form below to reach ${DEVELOPER_NAME} directly!`;

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", content: fallbackReply, timestamp: new Date() },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  // Check if user has scrolled up
  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    setShowScrollDown(scrollHeight - scrollTop - clientHeight > 60);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const messageCount = messages.length - 1; // exclude initial greeting

  return (
    <>
      {/* ────── Floating Trigger Button ────── */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center"
        style={{
          background: "linear-gradient(135deg, var(--color-accent), rgba(var(--accent-rgb), 0.8))",
          boxShadow: "0 4px 24px rgba(var(--accent-rgb), 0.35), 0 0 0 1px rgba(var(--accent-rgb), 0.1)",
        }}
        whileHover={{ scale: 1.08, boxShadow: "0 6px 32px rgba(var(--accent-rgb), 0.5)" }}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle chatbot"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="x"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <FiX size={20} color="#fff" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <FiMessageCircle size={20} color="#fff" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unread badge */}
        {!isOpen && messageCount > 0 && (
          <motion.div
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold"
            style={{ background: "#EF4444", color: "#fff" }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            {messageCount > 9 ? "9+" : messageCount}
          </motion.div>
        )}
      </motion.button>

      {/* ────── Chat Panel ────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] sm:w-[400px] rounded-2xl overflow-hidden"
            style={{
              background: "var(--bg)",
              border: "1px solid var(--border)",
              boxShadow:
                "0 25px 80px rgba(0,0,0,0.4), 0 0 0 1px rgba(var(--accent-rgb), 0.05), inset 0 1px 0 rgba(255,255,255,0.03)",
              maxHeight: "580px",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* ── Header ── */}
            <div
              className="relative px-5 py-4 flex items-center gap-3.5"
              style={{
                background: "linear-gradient(to bottom, var(--surface), var(--bg))",
                borderBottom: "1px solid var(--border)",
              }}
            >
              {/* AI Avatar */}
              <div className="relative">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{
                    background: "linear-gradient(135deg, rgba(var(--accent-rgb), 0.15), rgba(var(--accent-rgb), 0.05))",
                    border: "1px solid rgba(var(--accent-rgb), 0.15)",
                  }}
                >
                  <HiSparkles size={18} style={{ color: "var(--color-accent)" }} />
                </div>
                {/* Online indicator */}
                <div
                  className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full"
                  style={{
                    background: "#22C55E",
                    border: "2px solid var(--bg)",
                    boxShadow: "0 0 6px rgba(34, 197, 94, 0.4)",
                  }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div
                  className="text-sm font-semibold tracking-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Portfolio AI
                </div>
                <div
                  className="text-[11px] font-mono flex items-center gap-1.5"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: "#22C55E" }} />
                  Online · Ask me anything
                </div>
              </div>

              {/* Close button */}
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 hover:bg-[rgba(255,255,255,0.05)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close chat"
              >
                <FiX size={16} />
              </button>
            </div>

            {/* ── Messages ── */}
            <div
              ref={messagesContainerRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-4 py-5 space-y-4"
              style={{ maxHeight: 380 }}
            >
              {messages.map((msg, idx) => (
                <motion.div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  initial={reduce ? {} : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx === messages.length - 1 ? 0.1 : 0 }}
                >
                  <div className={`max-w-[85%] ${msg.role === "assistant" ? "flex gap-2.5" : ""}`}>
                    {/* Bot avatar */}
                    {msg.role === "assistant" && (
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          background: "rgba(var(--accent-rgb), 0.08)",
                          border: "1px solid rgba(var(--accent-rgb), 0.1)",
                        }}
                      >
                        <HiSparkles size={12} style={{ color: "var(--color-accent)" }} />
                      </div>
                    )}

                    <div>
                      <div
                        className="rounded-2xl px-4 py-3 text-[13px] leading-relaxed"
                        style={
                          msg.role === "user"
                            ? {
                                background: "linear-gradient(135deg, var(--color-accent), rgba(var(--accent-rgb), 0.85))",
                                color: "#fff",
                                borderBottomRightRadius: "6px",
                              }
                            : {
                                background: "var(--surface)",
                                border: "1px solid var(--border)",
                                color: "var(--text-secondary)",
                                borderBottomLeftRadius: "6px",
                              }
                        }
                      >
                        {msg.content}
                      </div>
                      <div
                        className={`text-[10px] font-mono mt-1.5 px-1 ${
                          msg.role === "user" ? "text-right" : "text-left"
                        }`}
                        style={{ color: "var(--text-muted)" }}
                      >
                        {formatTime(msg.timestamp)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <motion.div
                  className="flex justify-start"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <div className="flex gap-2.5">
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{
                        background: "rgba(var(--accent-rgb), 0.08)",
                        border: "1px solid rgba(var(--accent-rgb), 0.1)",
                      }}
                    >
                      <HiSparkles size={12} style={{ color: "var(--color-accent)" }} />
                    </div>
                    <div
                      className="rounded-2xl px-5 py-4 flex items-center gap-1.5"
                      style={{
                        background: "var(--surface)",
                        border: "1px solid var(--border)",
                        borderBottomLeftRadius: "6px",
                      }}
                    >
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ background: "var(--color-accent)" }}
                          animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: i * 0.2,
                            ease: "easeInOut",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Scroll to bottom */}
            <AnimatePresence>
              {showScrollDown && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  onClick={scrollToBottom}
                  className="absolute bottom-[140px] left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center z-10"
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                    color: "var(--text-secondary)",
                  }}
                >
                  <FiChevronDown size={14} />
                </motion.button>
              )}
            </AnimatePresence>

            {/* ── Quick prompts ── */}
            {messages.length <= 1 && (
              <div className="px-4 pb-3 flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-mono border transition-all duration-200"
                    style={{
                      background: "rgba(var(--accent-rgb), 0.04)",
                      borderColor: "rgba(var(--accent-rgb), 0.12)",
                      color: "var(--color-accent)",
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.background = "rgba(var(--accent-rgb), 0.1)";
                      (e.target as HTMLElement).style.borderColor = "rgba(var(--accent-rgb), 0.25)";
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLElement).style.background = "rgba(var(--accent-rgb), 0.04)";
                      (e.target as HTMLElement).style.borderColor = "rgba(var(--accent-rgb), 0.12)";
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {/* ── Input Area ── */}
            <div
              className="px-4 py-3"
              style={{
                borderTop: "1px solid var(--border)",
                background: "var(--surface)",
              }}
            >
              <div
                className="flex items-center gap-2 rounded-xl px-4 py-1 border transition-all duration-200"
                style={{
                  background: "var(--bg)",
                  borderColor: "var(--border)",
                }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about projects, skills..."
                  className="flex-1 bg-transparent py-3 text-[13px] outline-none placeholder:text-[var(--text-muted)]"
                  style={{ color: "var(--text)", fontFamily: "var(--font-body)" }}
                  disabled={isLoading}
                />
                <motion.button
                  onClick={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 disabled:opacity-20"
                  style={{
                    background: input.trim()
                      ? "var(--color-accent)"
                      : "transparent",
                    color: input.trim() ? "#fff" : "var(--text-muted)",
                  }}
                  whileTap={{ scale: 0.9 }}
                >
                  <FiSend size={14} />
                </motion.button>
              </div>

              <div
                className="flex items-center justify-center gap-1.5 mt-2.5"
                style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-muted)" }}
              >
                <HiSparkles size={10} style={{ color: "var(--color-accent)", opacity: 0.5 }} />
                Powered by Claude
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
