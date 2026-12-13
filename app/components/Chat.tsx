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
      <div className="flex-1 overflow-y-auto gap-3 flex flex-col w-full px-3 py-2 [&::-webkit-scrollbar]:w-0">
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

      <div className="relative flex h-12 border-t border-white/7 px-2 pb-2 pt-2">
        <input
          className="h-10 w-full rounded-xl border border-white/8 bg-[#090d16] pr-20 pl-3 text-sm text-[#f7f4ec] outline-none placeholder:text-[#62636b] focus:border-[#72b8ff]/50"
          type="text"
          value={input}
          placeholder="Send a message..."
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
        />
        <button
          onClick={handleSend}
          className="absolute right-2 top-2 flex h-10 items-center gap-1 rounded-xl border border-[#78baff]/50 bg-[#72b8ff] px-3 text-sm font-semibold text-[#07101d] transition hover:bg-[#a8ceff]"
        >
          <IoIosSend size={20} />
          Send
        </button>
      </div>
    </div>
  );
}