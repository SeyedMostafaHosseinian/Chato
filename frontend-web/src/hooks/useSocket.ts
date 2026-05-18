import { useState, useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { AUTH_TOKEN_LOCAL_STORAGE_KEY } from "../constants/localstorage-keys";

interface AuthData {
  token: string;
}

interface Message {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: string;
}

interface SendMessageData {
  roomId: string;
  text: string;
}

type SendMessageAck = {
  status: "ok" | "error";
  message?: string;
};

type ClientToServerEvents = {
  sendMessage: (
    data: SendMessageData,
    ack: (response: SendMessageAck) => void
  ) => void;
  joinRoom: (roomId: string) => void;
};

type SocketInstance = Socket<
  {
    newMessage: (message: Message) => void;
    chatHistory: (messages: Message[]) => void;
    connect: () => void;
    disconnect: () => void;
  },
  {
    sendMessage: (data: SendMessageData) => void;
    joinRoom: (roomId: string) => void;
  }
>;
type ServerToClientEvents = {
  newMessage: (message: { id: string; text: string }) => void;
};

type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function useSocket(serverUrl: string, authData?: AuthData) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const socketInstance = useRef<SocketInstance | null>(null);

  useEffect(() => {
    if (!socketInstance.current) {
      setIsConnecting(true);
      const token =
        authData?.token || localStorage.getItem(AUTH_TOKEN_LOCAL_STORAGE_KEY);
      socketInstance.current = io(serverUrl, {
        auth: { token },
        // reconnection: true,
        // reconnectionAttempts: 5,
        // reconnectionDelay: 1000,
      }) as SocketInstance;

      // Event listeners
      socketInstance.current.on("connect", () => {
        setIsConnected(true);
        setIsConnecting(false);
      });

      socketInstance.current.on("disconnect", () => {
        console.log("Socket disconnected");
        setIsConnected(false);
        setIsConnecting(false);
      });

      // Example: cleanup listeners on unmount
      return () => {
        socketInstance.current?.disconnect();
        socketInstance.current = null;
      };
    }
  }, [serverUrl, authData?.token]);

  // Function to send messages
  const sendMessage = useCallback(
    <T = any>(event: string, data: T): Promise<SendMessageAck> => {
      return new Promise((resolve, reject) => {
        const socket = socketInstance.current;

        if (!socket) {
          reject(new Error("Socket is not initialized"));
          return;
        }

        if (!isConnected) {
          reject(new Error("Socket is not connected"));
          return;
        }

        socket.emit(event, data, (response) => {
          resolve(response);
        });
      });
    },
    [isConnected]
  );

  // Function to listen to specific events
  const onEvent = useCallback(
    <T = any>(event: string, callback: (data: T) => void) => {
      if (socketInstance.current) {
        socketInstance.current.on(event, callback);
        // Cleanup listener on unmount
        return () => {
          socketInstance.current?.off(event, callback);
        };
      }
      return () => {}; // Return an empty function if socket is not available
    },
    []
  );

  return {
    socket: socketInstance.current,
    isConnected,
    sendMessage,
    onEvent,
    isConnecting,
  };
}

export default useSocket;
