"use client";

import { useState } from "react";
import YtSearch from "./ClientComs/YtSearch";
import Chat from "./Chat";

export default function Contorls({roomId}:{roomId:string}) {
  const [tab, setTab] = useState("Search");

  return (
    <div className="flex h-[min(70vh,640px)] min-h-[460px] w-full flex-col overflow-hidden rounded-2xl border border-[#c7d7ec]/8 bg-[#111827]/95 shadow-[0_20px_50px_rgba(0,0,0,0.32)] lg:h-full lg:min-h-0">
      <div className="flex w-full shrink-0 border-b border-[#c7d7ec]/8 bg-[#0c1220] p-1.5 text-sm">
        {(["Search", "Chat"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={tab === option}
            onClick={() => setTab(option)}
            className={`flex-1 rounded-lg py-2.5 font-medium transition ${
              tab === option
                ? "bg-[#72b8ff]/12 text-[#abd1ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                : "text-[#93a1b8] hover:text-[#d5deeb]"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="min-h-0 grow">
        {tab === "Search" ? <YtSearch roomId={roomId} /> : <Chat roomId={roomId} />}
      </div>
    </div>
  );
}
