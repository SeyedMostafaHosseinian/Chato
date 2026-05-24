import { useRef, useState, type KeyboardEvent } from "react";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { useBoundStore } from "../store/store";

export default function ChatInput({ roomId }: { roomId: string }) {
  const [value, setValue] = useState("");
  const { sendMessage } = useSocketContext();
  const { addMessagesToRoom, user } = useBoundStore();
  const isSendDisabled = value.trim().length === 0;
  const textAreaRef = useRef(null);
  const maxHeight = 150;

  function handleKeyDown(e: KeyboardEvent) {
    if (!e.shiftKey && e.key === "Enter") {
      e.preventDefault();
      handleSendMessage();
    }
  }

  function handleSendMessage() {
    if (isSendDisabled) return;
    const idFromClient = Math.random() * 10000000000 + "";
    sendMessage("sendMessage", {
      content: value,
      roomId,
      idFromClient,
    }).then((response) => {
      if (response.success) {
        const message = response?.data;
        addMessagesToRoom([message], roomId);
      }
    });
    addMessagesToRoom(
      [
        {
          author: user.name,
          content: value,
          date: new Date(),
          id: "",
          idFromClient,
          isSent: false,
          views: [],
        },
      ],
      roomId
    );
    setValue("");
  }
  return (
    <div
      onKeyDown={handleKeyDown}
      className="w-full px-4 flex gap-x-2 items-center bg-white"
    >
      <textarea
        placeholder="Type a message..."
        ref={textAreaRef}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          const el = e.target;
          if (!el) return;

          el.style.height = "auto";
          const nextHeight = Math.min(el.scrollHeight, maxHeight);
          el.style.height = `${nextHeight}px`;
        }}
        className="w-full mt-4 flex outline-0 max-h-200 h-10 resize-none text-sm text-gray-700"
        name="message"
        id="message"
      ></textarea>

      <button
        onClick={handleSendMessage}
        type="button"
        disabled={isSendDisabled}
        style={{ background: "none" }}
        className="cursor-pointer  transition-all disabled:text-gray-400 flex justify-center items-center text-purple-500 shrink-0"
      >
        <svg
          width="24"
          height="24"
          fill="currentColor"
          viewBox="0 0 1024 1024"
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M41.353846 876.307692l86.646154-320.984615h366.276923c9.846154 0 19.692308-9.846154 19.692308-19.692308v-39.384615c0-9.846154-9.846154-19.692308-19.692308-19.692308H128l-84.676923-315.076923C41.353846 157.538462 39.384615 151.630769 39.384615 145.723077c0-13.784615 13.784615-27.569231 29.538462-25.6 3.938462 0 5.907692 1.969231 9.846154 1.969231l886.153846 364.307692c11.815385 3.938462 19.692308 15.753846 19.692308 27.569231s-7.876923 21.661538-17.723077 25.6L78.769231 913.723077c-3.938462 1.969231-7.876923 1.969231-11.815385 1.969231-15.753846-1.969231-27.569231-13.784615-27.569231-29.538462 0-3.938462 0-5.907692 1.969231-9.846154z" />
        </svg>
      </button>
    </div>
  );
}
