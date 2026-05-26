import { Fragment, useEffect } from "react";
import type { MessageInterface } from "../types/message.interface";
import { useBoundStore } from "../store/store";
import { useParams } from "react-router-dom";
import { useSocketContext } from "../contexts/socket/useSocketContext";
import MessageContent from "./MessageContent";
import { calcRemainedScroll } from "../lib/utils/calc-remained-scroll";

export default function MessagesList({
  messages,
}: {
  messages: MessageInterface[];
}) {
  const params = useParams();
  const {
    user,
    rooms,
    updateMessageData,
    setFirstUnreadMessage,
    firstUnreadMessage,
  } = useBoundStore();
  const room = rooms.find((room) => room.id === params.id);
  const { isConnected, onEvent } = useSocketContext();
  const sortedMessages = [...messages].sort(
    (a, b) => +new Date(a.date) - +new Date(b.date)
  );
  const unreadMessages = sortedMessages.filter(
    (m) => m.author !== user.name && !m.views.includes(user.name)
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
  const lastReadMessage = [...sortedMessages].findLast(
    (m) => m.author === user.name || m.views.includes(user.name)
  );

  useEffect(() => {
    return () => {
      setFirstUnreadMessage(null, null);
    };
  }, []);

  useEffect(() => {
    /**
     * this constants are duplicated in bottom effect but based on tests and bugs,
     * we should declare them in the useEffect instead of in component scope!
     **/
    const tyEl = document.getElementById("ty");
    const isScrolled = tyEl.classList.contains("scrolled");
    const remainedScroll = calcRemainedScroll(tyEl);
    if (room?.id && unreadMessages?.[0]) {
      if (isScrolled && remainedScroll <= 200) return;
      setFirstUnreadMessage(room.id, unreadMessages[0]);
    }
  }, [messages]);

  useEffect(() => {
    if (isConnected) {
      onEvent(
        "message_read",
        (response: { roomId: string; message: MessageInterface }) => {
          updateMessageData(response.message, response.roomId);
        }
      );
    }
  }, [isConnected]);

  useEffect(() => {
    /**
     * this constants are duplicated in top effect but based on tests and bugs,
     * we should declare them in the each useEffect instead of in component scope!
     **/
    const tyEl = document.getElementById("ty");
    const isScrolled = tyEl.classList.contains("scrolled");

    const lastReadElement = document.getElementById(
      lastReadMessage?.idFromClient
    );

    if (isScrolled) return;
    const unreadMessagesElement = document.getElementById("unread-messages");

    if (unreadMessagesElement) {
      unreadMessagesElement?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });
      tyEl.classList.add("scrolled");
      return;
    }
    if (lastReadElement && !isScrolled) {
      lastReadElement.scrollIntoView();
      tyEl.classList.add("scrolled");
    }
  }, [messages]);

  return (
    <div id="ty" className="w-full overflow-y-auto h-full">
      <div className="flex-col flex justify-end gap-y-1 py-4">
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
                <Fragment key={m?.id}>
                  {firstUnreadMessage?.message?.id === m.id && (
                    <div
                      id="unread-messages"
                      className="w-full flex text-gray-500 bg-white py-1 justify-center"
                    >
                      Unread Messages
                    </div>
                  )}

                  <MessageContent message={m} />
                </Fragment>
              ))}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
