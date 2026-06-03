import { useBoundStore } from "../store/store";
import type { MessageInterface } from "../types/message.interface";

export default function UnreadMessagesCountBadge({
  messages,
}: {
  messages: MessageInterface[];
}) {
  const { user } = useBoundStore();
  const unreadMessages = messages.filter(
    (m) => m.author !== user.name && !m.views.includes(user.name)
  );
  return (
    <>
      {!!unreadMessages.length && (
        <span className="flex items-center justify-center font-bold text-[14px] w-6 h-6 rounded-full bg-purple-500 text-white shrink-0">
          {unreadMessages.length}
        </span>
      )}
    </>
  );
}
