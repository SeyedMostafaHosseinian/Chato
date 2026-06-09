import { Link } from "react-router-dom";
import { useBoundStore } from "../store/store";
import type { RoomInterface } from "../types/room.interface";
import UserChatProfile from "./UserChatProfile";
import UnreadMessagesCountBadge from "./UnreadMessagesCountBadge";

export default function ChatItem({ data }: { data: RoomInterface }) {
  const { user } = useBoundStore();
  const { users, messages } = data;
  const userContact = users.find((userItem) => userItem.name !== user?.name);
  const lastMessage = messages[messages.length - 1];

  return (
    <Link
      to={data.id}
      className="w-full h-20 p-2 flex items-center gap-x-2 border-b border-gray-200 hover:bg-gray-200 cursor-pointer"
    >
      {/* col-1 */}
      <UserChatProfile
        userData={userContact}
        isOnline={!!userContact?.isOnline}
      />

      {/* col-2 */}
      <div className="flex flex-col justify-center w-full">
        {/* row-1 */}
        <div className="w-full flex justify-between">
          <span className="text-gray-700 font-bold text-lg">
            {userContact?.name}
          </span>
          <span className="text-gray-500 text-base font-medium">
            {new Date(lastMessage.date).toLocaleString("en", {
              day: "numeric",
              month: "long",
              hour: "numeric",
              minute: "numeric",
            })}
          </span>
        </div>
        {/* row-2 */}
        <div className="flex items-center justify-between h-6">
          <div className="text-gray-500 font-bold text-xs">
            {lastMessage?.author === user?.name && (
              <span className="text-gray-500 bg-gray-200 p-1 rounded-sm">
                You:
              </span>
            )}
            <span>{lastMessage?.content}</span>
          </div>
          <UnreadMessagesCountBadge messages={messages} />
        </div>
      </div>
    </Link>
  );
}
