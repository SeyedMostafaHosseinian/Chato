import { colorClassnamesAndCharacterCategorized } from "../constants/color-characters";
import { useBoundStore } from "../store/store";
import type { RoomInterface } from "../types/room.interface";

export default function ChatItem({ data }: { data: RoomInterface }) {
  const { user } = useBoundStore();
  const { users, messages } = data;
  const userContact = users.find((userItem) => userItem.name !== user.name);
  const contactSplittedName = userContact?.name?.split("") || ["د", "م"];
  const lastMessage = messages[messages.length - 1];
  const colorClass =
    colorClassnamesAndCharacterCategorized.find((item) =>
      item.characters.includes(userContact.name[0].toLocaleLowerCase())
    ).className || colorClassnamesAndCharacterCategorized[0];

  return (
    <div className="w-full h-20 p-2 flex items-center gap-x-2 border-b border-gray-200 hover:bg-gray-200 cursor-pointer">
      {/* col-1 */}
      <div
        className={`w-12 h-12 flex items-center justify-center rounded-full relative text-white ${colorClass}`}
      >
        {contactSplittedName[0]}
        {contactSplittedName[1]}
        {
          <span className="bg-green-400 w-4 h-4 absolute bottom-0 end-0 rounded-full border border-white"></span>
        }
      </div>
      {/* col-2 */}
      <div className="flex flex-col justify-center">
        <div className="text-gray-700 font-bold text-lg">
          {userContact.name}
        </div>
        <div className="text-gray-500 font-bold text-xs">
          {lastMessage?.author === user.name && "You:"} {lastMessage?.content}
        </div>
      </div>
    </div>
  );
}
