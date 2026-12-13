"use client";

import { useEffect, useRef, useState } from "react";
import { IoIosSend } from "react-icons/io";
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
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-3 [&::-webkit-scrollbar]:w-0">
        {(!dataObject || Object.keys(dataObject).length === 0) && (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <span className="mb-3 grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-lg text-[#93a1b8]">
              <span aria-hidden="true">···</span>
            </span>
            <p className="text-sm font-medium text-[#d9e1ec]">The room is quiet</p>
            <p className="mt-1 text-xs text-[#8290a5]">Send a message to start the conversation.</p>
          </div>
        )}
        {dataObject &&
          Object.entries(dataObject).map(([key, value]) => {
            const isOwnMessage = value.sender === user;
            return (
              <div
                key={key}
                className={`relative w-fit max-w-[75%] break-words px-3.5 py-2 text-sm leading-relaxed ${
                  isOwnMessage
                    ? "self-end rounded-2xl rounded-br-md border border-[#72b8ff]/20 bg-[#72b8ff]/14 text-[#e5effa]"
                    : "self-start rounded-2xl rounded-bl-md border border-white/7 bg-[#1a1b22] text-[#d9d7cf]"
                }`}
              >
                {value.msg}
              </div>
            );
          })}

        <div ref={messagesEndRef} />
      </div>

      <div className="relative flex shrink-0 border-t border-white/10 px-3 py-3">
        <input
          className="h-10 w-full rounded-xl border border-white/8 bg-[#090d16] pl-3 pr-12 text-sm text-[#f7f4ec] outline-none placeholder:text-[#62636b] focus:border-[#72b8ff]/50"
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
          className="absolute right-4 top-[18px] flex h-9 w-9 items-center justify-center rounded-lg border border-[#78baff]/35 bg-[#72b8ff] text-[#07101d] transition hover:bg-[#a8ceff]"
        >
          <IoIosSend size={20} />
        </button>
      </div>
    </div>
  );
}