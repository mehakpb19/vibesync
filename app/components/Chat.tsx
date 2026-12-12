"use client";

import { useEffect, useRef, useState } from "react";
import { IoIosSend } from "react-icons/io";
import { IoChatbubbleEllipsesOutline } from "react-icons/io5";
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
      <div className="flex w-full flex-1 flex-col gap-3 overflow-y-auto px-3 py-2">
        {dataObject &&
          Object.entries(dataObject).map(([key, value]) => {
            const isOwnMessage = value.sender === user;
            return (
              <div
                key={key}
                className={`relative h-fit w-fit max-w-[78%] break-words rounded-2xl px-3 py-2 text-sm leading-relaxed ${
                  isOwnMessage
                    ? "self-end rounded-br-md bg-surface-2 text-text-primary"
                    : "self-start rounded-bl-md border border-border bg-surface-2 text-text-primary"
                }`}
              >
                {value.msg}
              </div>
            );
          })}

        {(!dataObject || Object.keys(dataObject).length === 0) && (
          <div className="flex flex-1 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-card border border-border bg-surface-2 text-text-secondary">
              <IoChatbubbleEllipsesOutline size={19} />
            </div>
            <h2 className="text-xl font-semibold text-text-primary">Start the conversation</h2>
            <p className="mt-2 text-sm text-text-secondary">Say hello to everyone in the room.</p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="relative flex h-16 shrink-0 border-t border-border bg-surface-1 p-2">
        <input
          className="h-12 w-full rounded-control border border-border-strong bg-surface-2 pr-20 pl-3 text-base text-text-primary outline-none placeholder:text-text-secondary"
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
          className="absolute right-2 bottom-2 flex h-12 items-center gap-1 rounded-control bg-primary px-3 text-sm font-semibold text-primary-fg hover:bg-primary-hover"
        >
          <IoIosSend size={20} />
          Send
        </button>
      </div>
    </div>
  );
}