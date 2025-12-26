import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { chatAPI } from "@/services/api";
import { useChats } from "../hooks/useChat";
import { useAuth } from "../hooks/useAuth";

export default function Sidebar() {
  const { chats, loading, refreshChats } = useChats();
  const { user } = useAuth();
  const [activeChat, setActiveChat] = useState<string>("");
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();

if ( !user ) {
    return null;
  }

  useEffect(() => {
     
    const id = pathname?.split("/")[1];
    if (id) setActiveChat(id);
  }, [pathname]);

  const openChat = (chatId: string) => {
    setActiveChat(chatId);
    router.push(`/${chatId}`);
  };

  const handleNewChat = async () => {
    const chat = await chatAPI.createNewChat();
    const id = chat.chatId;

    refreshChats();
    router.push(`/${id}`);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="hidden md:flex w-64 bg-[#0d1117] border-r border-gray-700 flex-col justify-between">
      {/* Top Section */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold">ChatGPT Clone</h2>
        </div>

        <div className="p-3 space-y-2 overflow-y-auto flex-1">
          <button
            onClick={handleNewChat}
            className="w-full bg-gray-800 px-3 py-2 rounded hover:bg-gray-700"
          >
            + New Chat
          </button>

          {loading && <p className="text-gray-500 text-sm px-2">Loading chats…</p>}
          {!loading && chats.length === 0 && (
            <p className="text-gray-500 text-sm px-2">No chats yet. Start one!</p>
          )}

          {chats.map((chat) => (
            <button
              key={chat.chatId}
              onClick={() => openChat(chat.chatId)}
              className={`w-full text-left px-3 py-2 rounded ${activeChat === chat.chatId ? "bg-gray-800" : "hover:bg-gray-700"
                }`}
            >
              <div className="font-medium truncate">{chat.title || "New Chat"}</div>
              {chat.lastMessage && (
                <div className="text-xs text-gray-400 truncate">{chat.lastMessage}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Logout at bottom */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
