import { useState, useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";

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

interface SendMessageAck {
  event: "messageSent";
  data: Message;
}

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

export function useSocket(serverUrl: string, authData?: AuthData) {
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const socketInstance = useRef<SocketInstance | null>(null);

  useEffect(() => {
    if (!socketInstance.current) {
      const token = authData?.token;

      socketInstance.current = io(serverUrl, {
        auth: {
          token: token,
        },
        // reconnection: true,
        // reconnectionAttempts: 5,
        // reconnectionDelay: 1000,
      }) as SocketInstance;

      // Event listeners
      socketInstance.current.on("connect", () => {
        console.log("Socket connected");
        setIsConnected(true);
      });

      socketInstance.current.on("disconnect", () => {
        console.log("Socket disconnected");
        setIsConnected(false);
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
    (event: keyof SocketInstance["events"]["response"], data: any) => {
      if (socketInstance.current && isConnected) {
        // Type assertion for emit
        (socketInstance.current as any).emit(event, data);
      } else {
        console.warn("Cannot send message: Socket is not connected.");
      }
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

  return { socket: socketInstance.current, isConnected, sendMessage, onEvent };
}

export default useSocket;
