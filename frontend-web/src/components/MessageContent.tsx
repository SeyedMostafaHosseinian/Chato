import { useBoundStore } from "../store/store";
import type { MessageInterface } from "../types/message.interface";

export default function MessageContent({
  message,
}: {
  message: MessageInterface;
}) {
  const { user } = useBoundStore();
  const isSelfMessage = message?.author === user.name;
  return (
    <div
      className={`w-full flex ${
        isSelfMessage ? "justify-end" : "justify-start "
      }`}
    >
      <div
        className={`p-2 rounded-xl text-white flex flex-col gap-y-1 ${
          isSelfMessage
            ? " bg-purple-700 rounded-bl-none "
            : "bg-gray-500 rounded-br-none"
        }`}
      >
        <span>{message.content}</span>
        <span className="text-end text-xs">
          {new Date(message.date).toLocaleString("en", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}
