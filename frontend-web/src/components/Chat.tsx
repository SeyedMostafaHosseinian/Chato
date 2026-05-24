import { Outlet } from "react-router-dom";
import { ChatList } from "./ChatList";
import { useEffect } from "react";
import { useBoundStore } from "../store/store";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import type { RoomInterface } from "../types/room.interface";
import type { MessageInterface } from "../types/message.interface";

export default function Chat() {
  const { addMessagesToRoom } = useBoundStore();
  const { onEvent, isConnected } = useSocketContext();

  useEffect(() => {
    onEvent(
      "update_messages",
      (response: {
        data: {
          room: RoomInterface;
          messages: MessageInterface[];
          isNewRoom: boolean;
        }[];
      }) => {
        if (response?.data) {
          response.data.forEach((nm) => {
            addMessagesToRoom(nm.messages, nm.room.id);
          });
        }
      }
    );
  }, [isConnected]);
  return (
    <div className="w-full h-screen flex justify-between items-start">
      <ChatList />
      <Outlet></Outlet>
    </div>
  );
}
