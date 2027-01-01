import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import {
  SOCKET_EVENTS,
  type ChatMessage,
  type ChatSettingsState,
  type ChatTheme,
  type ChatUser,
  type SocketEventMap,
} from "./types/chat";

type ChatContextValue = {
  connected: boolean;
  nickname: string;
  status: string;
  error: string | null;
  messages: ChatMessage[];
  users: ChatUser[];
  settings: ChatSettingsState;
  connectUser: (nickname: string) => void;
  sendMessage: (message: string) => boolean;
  setTheme: (theme: ChatTheme) => void;
  setBackgroundImage: (value: string) => void;
  setNotificationsEnabled: (value: boolean) => void;
  setTypingUsers: (users: ChatUser[]) => void;
  clearError: () => void;
};

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [nickname, setNickname] = useState("");
  const [status, setStatus] = useState("Conectando ao chat...");
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [settings, setSettings] = useState<ChatSettingsState>({
    theme: "classic",
    backgroundImage: "",
    notificationsEnabled: true,
    typingUsers: [],
  });

  useEffect(() => {
    const client = io(import.meta.env.VITE_SOCKET_URL, {
      autoConnect: true,
    });

    socketRef.current = client;

    client.on("connect", () => {
      setConnected(true);
      setStatus("Conectado. Escolha um nickname para entrar no chat.");
    });

    client.on("disconnect", () => {
      setConnected(false);
      setStatus("Conexão encerrada.");
    });

    client.on(SOCKET_EVENTS.JOINED, (data: SocketEventMap[typeof SOCKET_EVENTS.JOINED]) => {
      setStatus(`${data.username} entrou no chat.`);
      setMessages((prev) => [
        ...prev,
        {
          id: `${data.id}-${Date.now()}`,
          username: "Sistema",
          message: `${data.username} entrou no chat.`,
          type: "system",
        },
      ]);
    });

    client.on(SOCKET_EVENTS.LEFT, (data: SocketEventMap[typeof SOCKET_EVENTS.LEFT]) => {
      setStatus(`${data.username} saiu do chat.`);
      setMessages((prev) => [
        ...prev,
        {
          id: `${data.id}-${Date.now()}`,
          username: "Sistema",
          message: `${data.username} saiu do chat.`,
          type: "system",
        },
      ]);
    });

    client.on(SOCKET_EVENTS.USERS_UPDATE, (onlineUsers: SocketEventMap[typeof SOCKET_EVENTS.USERS_UPDATE]) => {
      setUsers(onlineUsers);
    });

    client.on(SOCKET_EVENTS.MESSAGE_RECEIVE, (data: SocketEventMap[typeof SOCKET_EVENTS.MESSAGE_RECEIVE]) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${data.username}-${Date.now()}`,
          username: data.username,
          message: data.message,
          type: "message",
        },
      ]);
    });

    client.on(SOCKET_EVENTS.ERROR, (data: SocketEventMap[typeof SOCKET_EVENTS.ERROR]) => {
      setError(data.message);
      setStatus("Não foi possível concluir a ação.");
    });

    return () => {
      client.off("connect");
      client.off("disconnect");
      client.off(SOCKET_EVENTS.JOINED);
      client.off(SOCKET_EVENTS.LEFT);
      client.off(SOCKET_EVENTS.USERS_UPDATE);
      client.off(SOCKET_EVENTS.MESSAGE_RECEIVE);
      client.off(SOCKET_EVENTS.ERROR);
      client.disconnect();
    };
  }, []);

  const connectUser = useCallback((value: string) => {
    const trimmed = value.trim().slice(0, 20);

    if (!trimmed) {
      setError("Informe um nickname válido.");
      return;
    }

    setNickname(trimmed);
    setError(null);
    socketRef.current?.emit(SOCKET_EVENTS.JOIN, { username: trimmed });
  }, []);

  const sendMessage = useCallback((message: string) => {
    const trimmed = message.trim();

    if (!trimmed) {
      setError("Digite uma mensagem antes de enviar.");
      return false;
    }

    if (!nickname) {
      setError("Defina um nickname antes de enviar mensagens.");
      return false;
    }

    socketRef.current?.emit(SOCKET_EVENTS.MESSAGE_SEND, { message: trimmed });
    return true;
  }, [nickname]);

  const setTheme = (theme: ChatTheme) => setSettings((prev) => ({ ...prev, theme }));
  const setBackgroundImage = (backgroundImage: string) =>
    setSettings((prev) => ({ ...prev, backgroundImage }));
  const setNotificationsEnabled = (notificationsEnabled: boolean) =>
    setSettings((prev) => ({ ...prev, notificationsEnabled }));
  const setTypingUsers = (typingUsers: ChatUser[]) =>
    setSettings((prev) => ({ ...prev, typingUsers }));
  const clearError = () => setError(null);

  const value = useMemo(
    () => ({
      connected,
      nickname,
      status,
      error,
      messages,
      users,
      settings,
      connectUser,
      sendMessage,
      setTheme,
      setBackgroundImage,
      setNotificationsEnabled,
      setTypingUsers,
      clearError,
    }),
    [connected, nickname, status, error, messages, users, settings, connectUser, sendMessage]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

// The hook lives next to its provider on purpose; this only affects fast refresh in development.
// eslint-disable-next-line react-refresh/only-export-components
export function useChat() {
  const context = useContext(ChatContext);

  if (!context) {
    throw new Error("useChat must be used inside a ChatProvider");
  }

  return context;
}
