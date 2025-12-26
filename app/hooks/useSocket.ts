"use client";
import { useEffect } from "react";
import { io } from "socket.io-client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ;

export const socket = io(BACKEND_URL, {
  transports: ["websocket"],
  autoConnect: true,
});

export default function useSocket(onMessage: (msg: any) => void) {
  useEffect(() => {
    socket.on("message", onMessage);

    return () => {
      socket.off("message");
    };
  }, [onMessage]);

  return socket;
}
