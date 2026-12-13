"use client";

import { useEffect, useRef, useState } from "react";
import { Getmsg, Postmsg } from "../Actions/ChatAction";

interface Message {
  sender: string;
  msg: string;
}

export default function Chat({ roomId }: { roomId: string }) {
  const { dataObject } = Getmsg(roomId) as { dataObject: Record<string, Message> | null };

  const [user, setUser] = useState<string>("");
  useEffect(() => {
    setUser(localStorage.getItem("user") ?? "");
  }, []);

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [dataObject]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || !user) return;
    Postmsg(trimmed, roomId, user);
    setInput("");
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto p-3.5 [&::-webkit-scrollbar]:w-1">
        {(!dataObject || Object.keys(dataObject).length === 0) && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-sky-400/80">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-5 4v-6.5a2.5 2.5 0 0 1-2.5-2.5v-4.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
            </span>
            <p className="text-sm font-medium text-slate-300">No messages yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Say hello to everyone in the room.
            </p>
          </div>
        )}
        {dataObject &&
          Object.entries(dataObject).map(([key, value]) => {
            const isOwnMessage = value.sender === user;
            return (
              <div
                key={key}
                className={`flex w-fit max-w-[85%] flex-col break-words ${
                  isOwnMessage ? "self-end items-end" : "self-start items-start"
                }`}
              >
                <div className="mb-1 text-[11px] font-semibold text-sky-400">
                  {value.sender}
                </div>
                <div
                  className={`rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                    isOwnMessage
                      ? "rounded-br-md border-sky-400/20 bg-sky-500/15 text-white"
                      : "rounded-bl-md border-white/[0.06] bg-[#080C14]/80 text-slate-200"
                  }`}
                >
                  {value.msg}
                </div>
              </div>
            );
          })}

        <div ref={messagesEndRef} />
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-white/[0.06] bg-[#0B101B]/60 p-3">
        <input
          className="h-10 min-w-0 flex-1 rounded-xl border border-white/[0.08] bg-[#080C14] px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400/50 focus:outline-none focus:ring-2 focus:ring-sky-400/15"
          type="text"
          value={input}
          placeholder="Send a message..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />
        <button
          type="button"
          aria-label="Send message"
          onClick={handleSend}
          className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#56A8F5] px-3.5 text-xs font-semibold text-[#080C14] transition-all hover:bg-sky-400 active:scale-95"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
            <path d="m17 3-6.5 14-1.6-5.9L3 9.5 17 3Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
            <path d="m8.9 11.1 3.6-3.6" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          </svg>
          Send
        </button>
      </div>
    </div>
  );
}