import { useState, useEffect, useCallback } from "react";
import { chatAPI } from "@/services/api";
import { useAuth } from "./useAuth";

export type ChatItem = {
  chatId: string;
  title: string;
  lastMessage?: string;
};

export const useChats = () => {
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const {user} = useAuth();

  if ( !user ) {
    return { chats: [], loading: false, refreshChats: async () => {}, setChats };
  }
  // load chats
  const loadChats = useCallback(async () => {
    setLoading(true);
    try {
      const data = await chatAPI.getChatList();
      setChats(data || []);
    } catch (err) {
      console.error("Failed to load chat list:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  return { chats, loading, refreshChats: loadChats, setChats };
};
