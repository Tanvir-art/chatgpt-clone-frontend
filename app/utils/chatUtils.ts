import { chatAPI } from "@/services/api";

export type ChatItem = {
  chatId: string;
  title: string;
  lastMessage?: string;
};

export const loadChats = async (): Promise<ChatItem[]> => {
  try {
    const data = await chatAPI.getChatList();
    return data || [];
  } catch (err) {
    console.error("Failed to load chat list", err);
    return [];
  }
};
