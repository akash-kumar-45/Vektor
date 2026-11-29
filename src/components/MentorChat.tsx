"use client";

import { useState } from "react";
import { Send, Bot, User, Loader2, Terminal } from "lucide-react";

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

interface Props {
  planId: string;
  initialHistory?: ChatMessage[];
  planContext: {
    studentName: string;
    education: string;
    targetRole: string;
    currentSkills: string[];
    skillGaps: { skill: string }[];
  };
}

const QUICK_PROMPTS = [
  "Ask me a mock interview / viva question for my weakest skill",
  "What's the #1 mistake beginners make in this field?",
  "Which project or case study should I tackle first?",
];

export default function MentorChat({
  planId,
  initialHistory = [],
  planContext,
}: Props) {
  const defaultGreeting: ChatMessage = {
    role: "assistant",
    text: `Hey ${planContext.studentName}! I've reviewed your roadmap for ${planContext.targetRole}. Ask me anything about your skill gaps, exams, projects, or say "mock interview" to practice live. Your chat history is saved automatically.`,
  };

  const [messages, setMessages] = useState<ChatMessage[]>(
    initialHistory.length > 0 ? initialHistory : [defaultGreeting]
  );
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const updatedHistory: ChatMessage[] = [
      ...messages,
      { role: "user", text: trimmed },
    ];
    setMessages(updatedHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          message: trimmed,
          history: updatedHistory,
          planContext,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || "Sorry, I hit a snag. Try asking that again!",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Connection hiccup—give it another shot." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[500px] flex-col rounded-xl border border-[#1e3268] bg-[#0b193d]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1e3268] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1e3268] bg-[#07112b] text-[#6b8eff]">
            <Terminal className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">
              Vektor AI Mentor
            </h3>
            <p className="font-mono text-[10px] text-[#a9d6ff]/60">
              Domain: {planContext.targetRole} &middot; Auto-saved
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-2.5 ${
              msg.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${
                msg.role === "user"
                  ? "bg-[#1d39c4] text-white"
                  : "border border-[#1e3268] bg-[#07112b] text-[#6b8eff]"
              }`}
            >
              {msg.role === "user" ? (
                <User className="h-3 w-3" />
              ) : (
                <Bot className="h-3 w-3" />
              )}
            </div>
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#1d39c4] text-white"
                  : "border border-[#1e3268] bg-[#07112b] text-[#e8f1ff]"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#a9d6ff]/70">
            <Loader2 className="h-3 w-3 animate-spin text-[#6b8eff]" />
            Thinking...
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 border-t border-[#1e3268] px-3.5 py-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            onClick={() => sendMessage(prompt)}
            className="rounded-md border border-[#1e3268] bg-[#07112b] px-2.5 py-1 font-mono text-[10px] text-[#a9d6ff]/80 transition hover:border-[#6b8eff] hover:text-white"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-[#1e3268] p-2.5"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask your mentor or start a mock interview..."
          className="flex-1 rounded-lg border border-[#1e3268] bg-[#07112b] px-3 py-2 text-xs text-white placeholder-[#a9d6ff]/40 outline-none focus:border-[#6b8eff]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1d39c4] text-white transition hover:bg-[#2748e0] disabled:opacity-40"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}