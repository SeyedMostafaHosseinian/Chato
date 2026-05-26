import { useEffect, useRef } from "react";
import { useBoundStore } from "../store/store";
import type { MessageInterface } from "../types/message.interface";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import { useParams } from "react-router-dom";
import { scrollToBottom } from "../lib/utils/scroll-to-bottom";
import { calcRemainedScroll } from "../lib/utils/calc-remained-scroll";

export default function MessageContent({
  message,
}: {
  message: MessageInterface;
}) {
  const { user } = useBoundStore();
  const isSelfMessage = message?.author === user.name;
  const isAContactSeen = !!message.views.find(
    (username) => username !== user.name
  );
  const messageBoxRef = useRef(null);
  const params = useParams();
  const { sendMessage } = useSocketContext();
  const { updateMessageData } = useBoundStore();
  const isFreshMessage =
    (new Date().getTime() - new Date(message?.date).getTime()) / 1000 <= 0.5;

  useEffect(() => {
    const tyEl = document.getElementById("ty");
    const scrollRemainedToEnd = calcRemainedScroll(tyEl);
    if (isFreshMessage) {
      if (isSelfMessage) {
        scrollToBottom(tyEl);
        return;
      }
      if (scrollRemainedToEnd <= 200) {
        scrollToBottom(tyEl);
      }
    }
  }, []);

  useEffect(() => {
    const el = messageBoxRef.current as HTMLDivElement;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (
              isSelfMessage ||
              message.views.includes(user.name) ||
              message.author === user.name
            )
              return;

            setTimeout(() => {
              sendMessage("add_seen", {
                roomId: params?.id,
                messageId: message.id,
              }).then((r: { success: true }) => {
                if (r.success) {
                  updateMessageData(
                    {
                      ...message,
                      views: [...message.views, user.name],
                    },
                    params?.id
                  );
                }
              });
            }, 300);
          }
        });
      },
      { threshold: 0.5 }
    );

    if (el) observer.observe(el);

    return () => {
      if (el) observer.unobserve(el);
    };
  }, []);
  const isSentSvg = (
    <svg
      width="16"
      height="16"
      viewBox="0 0 1024 1024"
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M315.012818 758.780875l0.208342-0.208342L840.034181 187.50763c12.083825-13.125534 32.501322-13.958901 45.626857-1.875077 13.125534 12.083825 13.958901 32.501322 1.875076 45.626857L338.347101 828.783723c-0.625025 0.625025-1.041709 1.250051-1.666735 1.875077-6.041913 6.041913-13.75056 9.16704-21.667548 9.375381h-0.208342l0.208342-81.253306z"
        fill="currentColor"
      />
      <path
        d="M312.9294 760.864293l2.083418-2.29176v81.253306c-8.542014 0.208342-17.29237-2.916785-23.959308-9.375381l-145.630926-145.630926c-12.70885-12.70885-12.70885-33.126348 0-45.835198s33.126348-12.70885 45.835198 0l121.671618 121.879959z"
        fill="currentColor"
      />
    </svg>
  );

  return (
    <div
      id={message.idFromClient}
      className={`w-full flex ${
        isSelfMessage ? "justify-end" : "justify-start "
      }`}
    >
      <div
        style={{
          animation: isFreshMessage ? "0.2s ease-in 1 pop-animation " : "",
        }}
        ref={messageBoxRef}
        className={`p-2 rounded-xl text-white flex flex-col backdrop-blur-xs gap-y-1 mx-4 ${
          isSelfMessage
            ? " bg-purple-700/70 rounded-br-none "
            : "bg-gray-500/70 rounded-bl-none"
        }`}
      >
        <span>{message.content}</span>
        <div className="flex items-center justify-end gap-x-2">
          <span className="text-xs">
            {new Date(message.date).toLocaleString("en", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          {isSelfMessage && (
            <div className="w-5">
              {message.isSent ? (
                <div className="flex items-center">
                  <span
                    className={`-me-3 ${
                      isAContactSeen ? "opacity-100" : "opacity-0"
                    }`}
                  >
                    {isSentSvg}
                  </span>
                  <span>{isSentSvg}</span>
                </div>
              ) : (
                <svg
                  width="12"
                  height="12"
                  fill="currentColor"
                  viewBox="0 0 1024 1024"
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path d="M512 1024C230.4 1024 0 793.6 0 512S230.4 0 512 0s512 230.4 512 512S793.6 1024 512 1024zM512 85.333333C277.333333 85.333333 85.333333 277.333333 85.333333 512s192 426.666667 426.666667 426.666667 426.666667-192 426.666667-426.666667S746.666667 85.333333 512 85.333333z" />
                  <path d="M512 554.666667c-25.6 0-42.666667-17.066667-42.666667-42.666667L469.333333 213.333333c0-25.6 17.066667-42.666667 42.666667-42.666667s42.666667 17.066667 42.666667 42.666667l0 298.666667C554.666667 537.6 537.6 554.666667 512 554.666667z" />
                  <path d="M682.666667 725.333333c-12.8 0-21.333333-4.266667-29.866667-12.8l-170.666667-170.666667c-17.066667-17.066667-17.066667-42.666667 0-59.733333s42.666667-17.066667 59.733333 0l170.666667 170.666667c17.066667 17.066667 17.066667 42.666667 0 59.733333C704 721.066667 695.466667 725.333333 682.666667 725.333333z" />
                </svg>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
