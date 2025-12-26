 "use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";
import { chatAPI } from "@/services/api";
import Sidebar from "../components/Sidebar";

type Msg = {
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
};

export default function ChatPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams<{ chatId: string }>();

  const chatId = params?.chatId || null;

  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const socket = useSocket((msg: Msg) => {
    setMessages((prev) => [...prev, msg]);
  });

  useEffect(() => {
    if (user?._id) socket.emit("join", user._id);
  }, [user?._id]);

  // Load chat history
  useEffect(() => {
    if (!chatId || !user?._id) return;

    const load = async () => {
      const data = await chatAPI.getMessages(chatId);
      setMessages(data?.messages || []);
    };

    load();
  }, [chatId, user?._id]);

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

      // first time → create chat
      if (!currentChatId) {
        const chat = await chatAPI.createNewChat();
        currentChatId = chat.chatId;

        router.replace(`/${currentChatId}`);
      }

      await chatAPI.sendMessage({
        chatId: currentChatId!,
        message: text,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0d1117] text-gray-200">
      <Sidebar />

      <div className="flex flex-col flex-1">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {!chatId && (
            <div className="text-gray-400 text-center mt-10">
              Start chatting 🚀
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex w-full ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm ${
                  m.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-[#1f2937] border border-gray-700"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-gray-400 text-sm">Assistant typing…</div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-gray-700">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="Send a message..."
              className="flex-1 p-3 rounded-xl bg-[#020617] border border-gray-700 focus:outline-none"
            />

            <button
              disabled={loading}
              onClick={sendMessage}
              className="px-4 py-2 rounded-xl bg-[#1e293b] hover:bg-[#334155]"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
