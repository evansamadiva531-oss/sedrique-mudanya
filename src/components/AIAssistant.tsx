/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Send, X, Bot, User } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ai, MODELS } from "../lib/gemini";
import ReactMarkdown from "react-markdown";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AIAssistant({ embedded = false }: { embedded?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm your SYNC AI. How can I help you scale your career today?" }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsTyping(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: m.content }]
      }));

      const response = await ai.models.generateContent({
        model: MODELS.flash,
        contents: [
            ...chatHistory.map(h => ({ role: h.role, parts: h.parts })),
            { role: "user", parts: [{ text: userMessage }] }
        ],
        config: {
          systemInstruction: "You are SYNC AI, the intelligent backbone of the SYNC professional networking platform. Your goal is to accelerate users' careers. You can help them: 1. Find relevant connections (suggest looking for people with specific job titles). 2. Summarize industry trends based on discussion forums. 3. Optimize their job search strategy. 4. Answer technical or career growth questions. Keep responses sharp, data-driven, and highly professional. Use Markdown for clarity.",
        }
      });

      const aiResponse = response.text || "I'm sorry, I couldn't process that.";
      setMessages((prev) => [...prev, { role: "assistant", content: aiResponse }]);
    } catch (error) {
      console.error("AI Assistant Error:", error);
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again later." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const assistantContent = (
    <div className={`flex flex-col h-full ${embedded ? 'bg-transparent' : 'glass-panel rounded-2xl overflow-hidden'}`}>
      {!embedded && (
        <div className="p-4 bg-zinc-900 border-b border-zinc-800 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand" />
            <span className="font-bold text-sm tracking-tight">Career Assistant</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="hover:opacity-70">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-none">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[90%] p-3 rounded-2xl flex gap-3 ${
              msg.role === "user" 
                ? "bg-brand text-white rounded-tr-none" 
                : "bg-zinc-800 text-zinc-300 rounded-tl-none border border-zinc-750"
            }`}>
              <div className="markdown-body">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-zinc-800 p-3 rounded-2xl rounded-tl-none animate-pulse border border-zinc-750">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-brand rounded-full animate-bounce" />
                <div className="w-1 h-1 bg-brand rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1 h-1 bg-brand rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-zinc-800 shrink-0">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Ask about jobs..."
            className="w-full bg-zinc-800 border-none rounded-2xl py-3 px-4 text-xs text-white placeholder-zinc-500 focus:ring-1 focus:ring-brand outline-none"
          />
          <button
            onClick={handleSend}
            disabled={isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand hover:opacity-80 disabled:opacity-30 disabled:text-zinc-600 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  if (embedded) return assistantContent;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-80 sm:w-96 h-[500px]"
          >
            {assistantContent}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-brand text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform flex items-center justify-center"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>
    </div>
  );
}

