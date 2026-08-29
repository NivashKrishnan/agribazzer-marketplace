"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

interface Message {
  id: number;
  senderId: number;
  receiverId: number;
  content: string;
  isRead?: boolean | null;
  createdAt: string;
  productId?: number | null;
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sellerId = searchParams.get("seller");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [myUserId, setMyUserId] = useState<number | null>(null);
  const [receiverId, setReceiverId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (r.status === 401) { router.push("/login"); throw new Error(); }
        return r.json();
      })
      .then((data) => {
        setMyUserId(data.user?.id);
        if (sellerId) {
          setReceiverId(parseInt(sellerId));
          loadMessages(parseInt(sellerId));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sellerId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function loadMessages(withId: number) {
    const res = await fetch(`/api/messages?with=${withId}`);
    if (res.ok) {
      const data = await res.json();
      setMessages(data.messages || []);
    }
  }

  async function sendMessage() {
    if (!input.trim() || !receiverId) return;
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId, content: input.trim() }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
      setInput("");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />
      <div className="max-w-2xl mx-auto w-full px-4 py-6 flex-1 flex flex-col">
        <h1 className="text-xl font-bold text-gray-900 mb-4">💬 Messages</h1>

        {!sellerId ? (
          <div className="flex-1 bg-white rounded-2xl border border-gray-100 flex items-center justify-center">
            <div className="text-center py-12">
              <div className="text-5xl mb-4">💬</div>
              <p className="text-gray-500">Select a seller to chat with</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat window */}
            <div className="flex-1 bg-white rounded-2xl border border-gray-100 overflow-y-auto p-4 space-y-3 mb-3" style={{ minHeight: "400px", maxHeight: "500px" }}>
              {loading ? (
                <div className="text-center text-gray-400 py-8">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-3">💬</div>
                  <p className="text-gray-500 text-sm">Start a conversation!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.senderId === myUserId;
                  return (
                    <div key={msg.id} className={`flex ${isMe ? "flex-row-reverse" : ""} gap-2`}>
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${isMe ? "bg-green-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                        {isMe ? "U" : "S"}
                      </div>
                      <div className={`max-w-xs rounded-2xl px-4 py-2 text-sm ${isMe ? "bg-green-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                        <p>{msg.content}</p>
                        <p className={`text-xs mt-1 ${isMe ? "text-white/60" : "text-gray-400"}`}>
                          {new Date(msg.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={endRef} />
            </div>

            {/* Input */}
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-green-500"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="bg-green-600 text-white px-5 rounded-xl font-bold hover:bg-green-700 disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-500">Loading...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
