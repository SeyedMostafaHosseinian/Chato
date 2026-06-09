import { useParams } from "react-router-dom";
import UserChatProfile from "./UserChatProfile";
import { useBoundStore } from "../store/store";
import newPatternImg from "../assets/new-pattern-6.png";
import ChatInput from "./ChatInput";
import MessagesList from "./MessagesList";

export default function ChatDisplay() {
  const params = useParams();
  const { rooms, user } = useBoundStore();
  const room = rooms.find((room) => room.id === params.id);
  const contact = room?.users?.find(
    (userItem) => userItem?.name !== user?.name
  );
  const messages = room?.messages || [];

  return (
    <div
      style={{ backgroundImage: `url(${newPatternImg})` }}
      className="w-full flex flex-col justify-between bg-contain bg-gray-200 h-full"
    >
      {/* row-1 */}
      <div className="w-full flex gap-x-2 p-2 border-b items-center border-gray-300 bg-white shadow">
        <UserChatProfile userData={contact} isOnline={!!contact?.isOnline} />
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
      {messages && <MessagesList messages={messages} key={room?.id} />}
      {/* row-3 */}
      <ChatInput roomId={room?.id} />
    </div>
  );
}
