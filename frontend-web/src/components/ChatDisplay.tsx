import { useParams } from "react-router-dom";
import UserChatProfile from "./UserChatProfile";
import { useBoundStore } from "../store/store";
import MessageContent from "./MessageContent";
import type { MessageInterface } from "../types/message.interface";
import newPatternImg from "../assets/new-pattern-6.png";

export default function ChatDisplay() {
  const params = useParams();
  const { rooms, user } = useBoundStore();
  const room = rooms.find((room) => room.id === params.id);
  const contact = room?.users?.find(
    (userItem) => userItem?.name !== user?.name
  );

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

  return (
    <div
      style={{ backgroundImage: `url(${newPatternImg})` }}
      className="w-full flex flex-col h-full justify-between bg-contain bg-gray-200"
    >
      {/* row-1 */}
      <div className="w-full flex gap-x-2 p-4 border-b border-gray-300 bg-white shadow">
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
      <div className="w-full h-full p-4 flex flex-col justify-end gap-y-1">
        {Object.entries(groupedByDay).map((dam) => {
          return (
            <>
              <div className="w-full flex justify-center my-1">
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
            </>
          );
        })}
      </div>
      {/* row-3 */}
      <div className="w-full h-20 border-t border-gray-300 bg-white shadow"></div>
    </div>
  );
}
