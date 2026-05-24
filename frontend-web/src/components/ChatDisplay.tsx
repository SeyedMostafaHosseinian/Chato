import { data, useParams } from "react-router-dom";
import UserChatProfile from "./UserChatProfile";
import { useBoundStore } from "../store/store";
import MessageContent from "./MessageContent";
import type { MessageInterface } from "../types/message.interface";
import newPatternImg from "../assets/new-pattern-6.png";
import ChatInput from "./ChatInput";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { Fragment, useEffect, useRef } from "react";

export default function ChatDisplay() {
  const params = useParams();
  const { rooms, user, addMessageToRoom, updateMessageData } = useBoundStore();
  const { isConnected, onEvent } = useSocketContext();
  const room = rooms.find((room) => room.id === params.id);
  const contact = room?.users?.find(
    (userItem) => userItem?.name !== user?.name
  );
  const messagesEndRef = useRef(null);
  const scrollToBottom = () => {
    const el = messagesEndRef.current as HTMLDivElement;
    el?.scrollIntoView({ behavior: "instant" });
  };
  useEffect(() => {
    if (isConnected) {
      onEvent("update_one_room", (response: { data: MessageInterface }) => {
        if (response?.data) {
          addMessageToRoom(response.data, params.id);
        }
      });

      onEvent(
        "message_read",
        (response: { roomId: string; message: MessageInterface }) => {
          updateMessageData(response.message, response.roomId);
        }
      );
    }
  }, [isConnected]);

  const messages = room?.messages || [];
  const sortedMessages = [...messages].sort(
    (a, b) => +new Date(a.date) - +new Date(b.date)
  );
  const getDayKey = (date) => new Date(date).toISOString().split("T")[0];

  const groupedByDay: Record<string, MessageInterface[]> =
    sortedMessages.reduce((acc, message) => {
      const dayKey = getDayKey(message.date);

      if (!acc[dayKey]) {
        acc[dayKey] = [];
      }

      acc[dayKey].push(message);
      return acc;
    }, {});

  useEffect(() => {
    scrollToBottom();
  }, [sortedMessages]);

  return (
    <div
      style={{ backgroundImage: `url(${newPatternImg})` }}
      className="w-full flex flex-col justify-between bg-contain bg-gray-200 h-full"
    >
      {/* row-1 */}
      <div className="w-full flex gap-x-2 p-2 border-b items-center border-gray-300 bg-white shadow">
        <UserChatProfile userData={contact} isOnline={true} />
        <div className="flex flex-col items-start gap-y-0.5">
          <span className="text-xl font-bold text-gray-700">
            {contact?.name}
          </span>
          <span
            className={`rounded-md p-0.5 text-md ${
              contact?.isOnline
                ? "bg-green-100 text-green-500"
                : "bg-red-100 text-red-500"
            }`}
          >
            {contact?.isOnline ? "Online" : "Offline"}
          </span>
        </div>
      </div>
      {/* row-2 */}
      <div className="w-full p-4 overflow-y-auto h-full">
        <div className="flex-col flex justify-end gap-y-1">
          {Object.entries(groupedByDay).map((dam) => {
            return (
              <Fragment key={dam[0]}>
                <div className="w-full flex sticky top-0 justify-center my-1">
                  <span className="py-1 px-2 rounded-full text-white bg-opacity-10 bg-gray-500/80 font-bold">
                    {new Date(dam[0]).toLocaleString("en", {
                      day: "numeric",
                      month: "long",
                    })}
                  </span>
                </div>
                {dam[1].map((m) => (
                  <MessageContent message={m} key={m?.id} />
                ))}
              </Fragment>
            );
          })}
          <div ref={messagesEndRef}></div>
        </div>
      </div>
      {/* row-3 */}
      <ChatInput roomId={room?.id} />
    </div>
  );
}
