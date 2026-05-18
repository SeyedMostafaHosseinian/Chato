import { useBoundStore } from "../store/store";
import ChatItem from "./ChatItem";
import NewChatButton from "./NewChatButton";

export function ChatList() {
  const { user, rooms } = useBoundStore();
  return (
    <div className="w-96 h-full flex flex-col border-e border-gray-300 ">
      <div className="w-full h-22 flex justify-between items-center p-4 border-b border-gray-300">
        <h1 className="text-2xl font-bold text-purple-500">Chato</h1>
        <span>{user?.name}</span>
        <NewChatButton />
      </div>
      {rooms.map((room) => (
        <ChatItem key={room.id} data={room} />
      ))}
    </div>
  );
}
