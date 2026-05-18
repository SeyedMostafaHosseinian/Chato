import { useContext } from "react";
import { SocketContext } from "./SocketContext";
import type { Socket } from "socket.io-client";

export const useSocketContext = (): {
  socket: Socket;
  isConnected: boolean;
  onEvent: <T = any>(event: string, callback: (data: T) => void) => () => void;
  sendMessage: <T = any>(event: string, data: T) => Promise<any>;
  isConnecting: boolean;
} => {
  return useContext(SocketContext);
};
