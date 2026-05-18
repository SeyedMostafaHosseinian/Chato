import useSocket from "../../hooks/useSocket";
import { SocketContext } from "./SocketContext";

export function SocketProvider({ children }) {
  const { isConnected, onEvent, sendMessage, socket, isConnecting } = useSocket(
    "http://localhost:3000/event"
  );

  return (
    <SocketContext.Provider
      value={{ socket, isConnected, onEvent, sendMessage, isConnecting }}
    >
      {children}
    </SocketContext.Provider>
  );
}
