"use client";

import { useState, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: Array<{ title: string; description: string; score?: number }>;
  relatedProducts?: Array<{ name: string; price: string; city: string }>;
  type?: string;
}

const QUICK_QUESTIONS = [
  "What can I do with 500 kg rice straw?",
  "I want to grow tomatoes — what do I need?",
  "Find tractor services near me",
  "How do I sell my farm produce?",
  "What is the best fertilizer for paddy?",
  "Banana stem waste uses and buyers",
  "How to set up drip irrigation?",
  "Coconut husk opportunities",
];

export default function AIAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "👋 Hello! I'm AGRIBAZZER AI — your agriculture assistant. I can help with:",
      suggestions: [
        { title: "🌾 Farm Waste Opportunities", description: "Find buyers and uses for rice straw, coconut husk, groundnut shells, banana stems" },
        { title: "🌱 Crop Input Recommendations", description: "Seeds, fertilizers, irrigation advice for your crop and growth stage" },
        { title: "🚜 Services & Equipment", description: "Find tractors, harvesters, soil testing, transport services" },
        { title: "📦 Buy & Sell", description: "How to buy or sell farm produce, products and services" },
      ],
      type: "general",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [wasteMode, setWasteMode] = useState(false);
  const [wasteForm, setWasteForm] = useState({ wasteType: "", quantity: "", location: "", condition: "dry" });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage(text?: string) {
    const messageText = text || input.trim();
    if (!messageText || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageText }),
      });

      const data = await res.json();
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.response?.message || "I couldn't process that. Please try again.",
        suggestions: data.response?.suggestions,
        relatedProducts: data.relatedProducts,
        type: data.response?.type,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "Sorry, I'm having trouble connecting. Please try again.",
        type: "general",
      }]);
    }
    setLoading(false);
  }

  async function submitWasteMatch() {
    if (!wasteForm.wasteType) return;
    setWasteMode(false);
    setLoading(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: `Find buyers for: ${wasteForm.quantity}kg ${wasteForm.wasteType} (${wasteForm.condition}) from ${wasteForm.location || "my location"}`,
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/ai/waste-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(wasteForm),
      });
      const data = await res.json();

      const matches = data.matches || [];
      const summary = data.summary || {};

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        type: "waste",
        content: `AI Waste Match Results for **${summary.wasteType}** (${summary.quantity})\n\n${data.disclaimer || ""}`,
        suggestions: matches.map((m: { title: string; matchScore: number; buyerType: string; distance: string; estimatedValue: string; reasons: string[]; note?: string }) => ({
          title: `${m.title} — ${m.matchScore}% match`,
          description: `📍 ${m.distance} • 🏭 ${m.buyerType} • 💰 ${m.estimatedValue}\n${m.reasons?.join(" • ") || ""}${m.note ? `\n⚠️ ${m.note}` : ""}`,
          score: m.matchScore,
        })),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "Waste matching temporarily unavailable.",
        type: "waste",
      }]);
    }
    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="max-w-4xl mx-auto w-full px-4 py-6 flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-700 to-teal-600 rounded-2xl p-5 mb-4 text-white">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl">🤖</div>
            <div>
              <h1 className="font-black text-xl">AGRIBAZZER AI</h1>
              <p className="text-white/80 text-sm">Agriculture Intelligence Assistant</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-xs text-white/80">Online</span>
            </div>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 font-medium mb-2">Quick Questions</p>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="whitespace-nowrap text-xs bg-white border border-gray-200 hover:border-green-400 hover:text-green-700 text-gray-600 px-3 py-1.5 rounded-full transition-all flex-shrink-0"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-y-auto p-4 space-y-4 mb-4" style={{ minHeight: "400px", maxHeight: "500px" }}>
          {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${msg.role === "user" ? "bg-green-600 text-white" : "bg-amber-500 text-white"}`}>
                {msg.role === "user" ? "U" : "🤖"}
              </div>
              <div className={`max-w-[80%] ${msg.role === "user" ? "items-end" : "items-start"} flex flex-col gap-2`}>
                <div className={`rounded-2xl p-3 text-sm ${msg.role === "user" ? "bg-green-600 text-white" : "bg-gray-50 text-gray-800 border border-gray-100"}`}>
                  {msg.content.split("\n").map((line, i) => (
                    <p key={i} className={i > 0 ? "mt-1" : ""}>{line}</p>
                  ))}
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="space-y-2 w-full">
                    {msg.suggestions.map((sug, i) => (
                      <div key={i} className="bg-white border border-gray-200 rounded-xl p-3 text-sm hover:border-green-300 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-900">{sug.title}</p>
                          {sug.score !== undefined && (
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${sug.score >= 80 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                              {sug.score}%
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 text-xs mt-1 whitespace-pre-line">{sug.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {msg.relatedProducts && msg.relatedProducts.length > 0 && (
                  <div className="w-full">
                    <p className="text-xs text-gray-500 mb-2">Related Products on AGRIBAZZER:</p>
                    <div className="grid grid-cols-2 gap-2">
                      {msg.relatedProducts.map((p, i) => (
                        <div key={i} className="bg-green-50 border border-green-200 rounded-xl p-2 text-xs">
                          <p className="font-medium text-gray-900 line-clamp-1">{p.name}</p>
                          <p className="text-green-700 font-bold">{p.price}</p>
                          <p className="text-gray-500">📍 {p.city}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center text-sm">🤖</div>
              <div className="bg-gray-50 border border-gray-100 rounded-2xl p-3 flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                <span className="text-xs text-gray-500">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Waste Match Tool */}
        {wasteMode && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4">
            <h3 className="font-bold text-amber-800 mb-3">🔍 AI Waste Match Engine</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Waste Type *</label>
                <select
                  value={wasteForm.wasteType}
                  onChange={(e) => setWasteForm(p => ({ ...p, wasteType: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-500"
                >
                  <option value="">Select waste type</option>
                  {["Rice Straw", "Coconut Husk", "Coconut Shell", "Groundnut Shell", "Banana Stem", "Maize Residue", "Sugarcane Bagasse", "Other Farm Waste"].map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Quantity (kg)</label>
                <input
                  type="number"
                  value={wasteForm.quantity}
                  onChange={(e) => setWasteForm(p => ({ ...p, quantity: e.target.value }))}
                  placeholder="e.g. 500"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Location</label>
                <input
                  type="text"
                  value={wasteForm.location}
                  onChange={(e) => setWasteForm(p => ({ ...p, location: e.target.value }))}
                  placeholder="Your city/district"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Condition</label>
                <select
                  value={wasteForm.condition}
                  onChange={(e) => setWasteForm(p => ({ ...p, condition: e.target.value }))}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-amber-500"
                >
                  <option value="dry">Dry</option>
                  <option value="fresh">Fresh / Green</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={submitWasteMatch} className="flex-1 bg-amber-600 text-white py-2 rounded-xl text-sm font-bold hover:bg-amber-700">
                🔍 Find Matches
              </button>
              <button onClick={() => setWasteMode(false)} className="px-4 bg-gray-200 text-gray-700 py-2 rounded-xl text-sm font-semibold hover:bg-gray-300">
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Input */}
        <div className="flex gap-3">
          <button
            onClick={() => setWasteMode(!wasteMode)}
            className="flex-shrink-0 bg-amber-100 hover:bg-amber-200 text-amber-700 px-4 py-3 rounded-xl text-sm font-semibold transition-all"
            title="Waste Matching Tool"
          >
            ♻️ Waste
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
            placeholder="Ask about farming, waste opportunities, products..."
            className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500 bg-white"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
          >
            Send
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-2 text-center">
          ⚠️ AI responses are informational only. Consult certified agronomists for professional advice. Waste buyer availability varies by region.
        </p>
      </div>

      <Footer />
    </div>
  );
}
