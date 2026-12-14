"use client";

import { useState } from "react";
import YtSearch from "./ClientComs/YtSearch";
import Chat from "./Chat";

export default function Contorls({roomId}:{roomId:string}) {
  const [tab, setTab] = useState("Search");

  return (
    <div className="flex h-[520px] min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111722]/85 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_24px_64px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl lg:h-full">
      <div className="m-3.5 mb-0 grid shrink-0 grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-[#080C14]/90 p-1.5">
        {(["Search", "Chat"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={tab === option}
            onClick={() => setTab(option)}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all sm:text-sm ${
              tab === option
                ? "bg-[#1B2436] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.4)]"
                : "cursor-pointer font-medium text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
            }`}
          >
            {option === "Search" ? (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px]">
                <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13 13 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px]">
                <path d="M4 4.5h12A1.5 1.5 0 0 1 17.5 6v7a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 3V14.5A1.5 1.5 0 0 1 3.5 13V6A1.5 1.5 0 0 1 5 4.5Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.4" />
              </svg>
            )}
            {option}
          </button>
        ))}
      </div>

      <div
        aria-hidden={tab !== "Search"}
        className={tab === "Search" ? "min-h-0 grow" : "hidden"}
      >
        <YtSearch roomId={roomId} />
      </div>
      <div
        aria-hidden={tab !== "Chat"}
        className={tab === "Chat" ? "min-h-0 grow" : "hidden"}
      >
        <Chat roomId={roomId} />
      </div>
    </div>
  );
}
