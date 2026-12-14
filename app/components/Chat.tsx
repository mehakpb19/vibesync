"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Getmsg, Postmsg, type ChatMessage } from "../Actions/ChatAction";

function subscribeToUser(callback: () => void) {
  const userUpdatedEvent = "vibesync:user-updated";
  window.addEventListener("storage", callback);
  window.addEventListener(userUpdatedEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(userUpdatedEvent, callback);
  };
}

function getUserSnapshot() {
  return localStorage.getItem("user") ?? "";
}

function getServerUserSnapshot() {
  return "";
}

function formatMessageTime(timestamp?: number): string | null {
  if (timestamp === undefined || !Number.isFinite(timestamp)) return null;

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Chat({ roomId }: { roomId: string }) {
  const { dataObject } = Getmsg(roomId);
  const user = useSyncExternalStore(
    subscribeToUser,
    getUserSnapshot,
    getServerUserSnapshot,
  );

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);
  const previousRoomIdRef = useRef(roomId);
  const previousLatestMessageIdRef = useRef<string | null>(null);
  const [showNewMessages, setShowNewMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messageGroups = useMemo(() => {
    const groups: ChatMessage[][] = [];
    for (const message of dataObject ?? []) {
      const currentGroup = groups[groups.length - 1];
      const previousMessage = currentGroup?.[currentGroup.length - 1];
      const withinTwoMinutes =
        previousMessage?.timestamp === undefined ||
        message.timestamp === undefined ||
        Math.abs(message.timestamp - previousMessage.timestamp) <= 120_000;

      if (
        currentGroup &&
        previousMessage?.sender === message.sender &&
        withinTwoMinutes
      ) {
        currentGroup.push(message);
      } else {
        groups.push([message]);
      }
    }
    return groups;
  }, [dataObject]);

  const scrollToLatest = useCallback((behavior: ScrollBehavior = "smooth") => {
    const scrollBehavior =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : behavior;
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: scrollBehavior });
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: scrollBehavior });
    }
    shouldAutoScrollRef.current = true;
    setShowNewMessages(false);
  }, []);

  useEffect(() => {
    const roomChanged = previousRoomIdRef.current !== roomId;
    if (roomChanged) {
      previousRoomIdRef.current = roomId;
      previousLatestMessageIdRef.current = null;
      shouldAutoScrollRef.current = true;
      setShowNewMessages(false);
    }

    const latestMessage = dataObject?.[dataObject.length - 1];
    if (!latestMessage) {
      previousLatestMessageIdRef.current = null;
      return;
    }

    const previousLatestMessageId = previousLatestMessageIdRef.current;
    const receivedNewMessage =
      previousLatestMessageId !== null &&
      latestMessage.id !== previousLatestMessageId;

    previousLatestMessageIdRef.current = latestMessage.id;
    if (roomChanged || previousLatestMessageId === null) {
      scrollToLatest("auto");
    } else if (receivedNewMessage && shouldAutoScrollRef.current) {
      scrollToLatest();
    } else if (receivedNewMessage) {
      setShowNewMessages(true);
    }
  }, [dataObject, roomId, scrollToLatest]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || !user || isSending) return;

    setIsSending(true);
    try {
      await Postmsg(trimmed, roomId, user);
      setInput((current) => (current === trimmed ? "" : current));
      scrollToLatest();
    } catch (error: unknown) {
      console.error("Failed to send chat message:", error);
    } finally {
      setIsSending(false);
    }
  };

  const canSend = input.trim().length > 0 && Boolean(user) && !isSending;

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div
        ref={messagesContainerRef}
        onScroll={(event) => {
          const element = event.currentTarget;
          shouldAutoScrollRef.current =
            element.scrollHeight - element.scrollTop - element.clientHeight <=
            80;
          if (shouldAutoScrollRef.current) setShowNewMessages(false);
        }}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3.5 py-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {messageGroups.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-[#1B2436]/60 text-slate-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
              >
                <path
                  d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-6.5a2.5 2.5 0 0 1-2.5-2.5v-4.5Z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <p className="text-sm text-slate-400">
              No messages yet - say hi while you watch.
            </p>
          </div>
        ) : (
          messageGroups.map((group, groupIndex) => {
            const isOwnGroup = group[0].sender === user;
            const lastMessage = group[group.length - 1];
            const timeLabel = formatMessageTime(lastMessage.timestamp);
            const dateTime =
              !timeLabel || lastMessage.timestamp === undefined
                ? undefined
                : new Date(lastMessage.timestamp).toISOString();

            return (
              <div
                key={group[0].id}
                className={`flex w-full flex-col ${
                  groupIndex > 0 ? "mt-3.5" : ""
                } ${isOwnGroup ? "items-end" : "items-start"}`}
              >
                {!isOwnGroup && (
                  <span className="mb-1 px-1 text-[11px] font-medium text-slate-400">
                    {group[0].sender}
                  </span>
                )}
                <div
                  className={`flex max-w-[82%] flex-col gap-1 ${
                    isOwnGroup ? "items-end" : "items-start"
                  }`}
                >
                  {group.map((message, messageIndex) => {
                    const isFirst = messageIndex === 0;
                    const isLast = messageIndex === group.length - 1;
                    const innerCorners = [
                      !isFirst &&
                        (isOwnGroup ? "rounded-tr-md" : "rounded-tl-md"),
                      !isLast &&
                        (isOwnGroup ? "rounded-br-md" : "rounded-bl-md"),
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <div
                        key={message.id}
                        className={`w-fit max-w-full rounded-2xl border px-3.5 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap [overflow-wrap:anywhere] ${
                          isOwnGroup
                            ? "border-[#56A8F5]/30 bg-[#56A8F5]/20 text-slate-50"
                            : "border-white/[0.07] bg-[#161E2E] text-slate-100"
                        } ${innerCorners}`}
                      >
                        {message.msg}
                      </div>
                    );
                  })}
                </div>
                {timeLabel && (
                  <time
                    className={`mt-1 px-1 text-[10px] text-slate-500 ${
                      isOwnGroup ? "self-end" : "self-start"
                    }`}
                    dateTime={dateTime}
                  >
                    {timeLabel}
                  </time>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} className="h-px shrink-0" />
      </div>

      <div className="relative shrink-0 border-t border-white/[0.06] bg-[#0B101B]/60 p-3">
        {showNewMessages && (
          <button
            type="button"
            onClick={() => scrollToLatest()}
            className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-full border border-white/[0.1] bg-[#1B2436] px-3 py-1.5 text-xs font-medium text-slate-200 shadow-lg transition-colors hover:bg-[#24314A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#56A8F5] motion-reduce:transition-none"
          >
            ↓ New messages
          </button>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void handleSend();
          }}
          className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#080C14]/90 px-3 py-1.5 transition-colors focus-within:border-[#56A8F5]/45 focus-within:ring-2 focus-within:ring-[#56A8F5]/15 motion-reduce:transition-none"
        >
          <input
            className="h-8 min-w-0 flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            type="text"
            value={input}
            placeholder="Send a message..."
            aria-label="Message"
            onChange={(event) => setInput(event.target.value)}
          />
          <button
            type="submit"
            aria-label="Send message"
            disabled={!canSend}
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors motion-reduce:transition-none ${
              canSend
                ? "cursor-pointer bg-[#56A8F5] text-[#080C14] hover:bg-[#70B7F7]"
                : "cursor-not-allowed bg-white/[0.05] text-slate-500"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
            >
              <path
                d="m17 3-6.5 14-1.6-5.9L3 9.5 17 3Z"
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.5"
              />
              <path
                d="m8.9 11.1 3.6-3.6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}