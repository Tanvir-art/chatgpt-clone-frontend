"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "./hooks/useAuth";
import useSocket from "./hooks/useSocket";
import { chatAPI } from "@/services/api";
import Sidebar from "./components/Sidebar";
import { useChats } from "./hooks/useChat";

type Messages = {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

export default function ChatPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const { refreshChats } = useChats();

  const [messages, setMessages] = useState<Messages[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatId, setChatId] = useState<string | null>(params.get("chatId"));

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
    }
  }, [authLoading, user, router]);


  // SOCKET
  const socket = useSocket((msg: Messages) => {
    setMessages((prev) => [...prev, msg]);
  });





  useEffect(() => {
    if (user?._id) socket.emit("join", user._id);
  }, [user?._id, socket]);

  // Load history
  useEffect(() => {
    if (!chatId || !user) return;

    const loadHistory = async () => {
      try {
        const data = await chatAPI.getMessages(chatId);
        setMessages(data.messages || []);
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };

    loadHistory();
  }, [chatId, user?._id]);

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading || !user?._id) return;

    const text = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      let currentChatId = chatId;

      if (!currentChatId) {
        const chat = await chatAPI.createNewChat();
        currentChatId = chat.chatId;
        setChatId(currentChatId);
        router.push(`/${currentChatId}`);
      }

      await chatAPI.sendMessage({ message: text, chatId: currentChatId! });

      refreshChats();
    } catch (err) {
      console.error("Failed to send message:", err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading)
    return (
      <div className="flex justify-center items-center h-screen bg-[#0d1117]">
        <p className="text-gray-400 text-lg">Loading...</p>
      </div>
    );

  return (
    <div className="flex h-screen bg-gradient-to-b from-[#0d1117] to-[#111827] text-gray-200">
      <Sidebar />

      <div className="flex flex-col flex-1">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!chatId && (
            <div className="flex flex-col justify-center items-center h-[70vh] text-gray-400 text-center text-2xl">
              🚀 Start chatting by sending your first message
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex w-full px-6 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] px-5 py-3 rounded-2xl text-sm break-words shadow-md ${msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700"
                  }`}
              >
                {msg.content}
              </div>
            </div>
          ))}


          {loading && (
            <div className="text-gray-400 text-sm italic">Assistant is typing…</div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-700 bg-[#0f121a] sticky bottom-0">
          <div className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 p-3 rounded-2xl bg-[#1f2230] border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-200"
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
