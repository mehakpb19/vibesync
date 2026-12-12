"use client";

import { useState } from "react";
import YtSearch from "./ClientComs/YtSearch";
import Chat from "./Chat";

export default function Contorls({roomId}:{roomId:string}) {
  const [tab, setTab] = useState("Youtube");

  return (
    <div className="flex h-[460px] min-h-0 w-full flex-col overflow-hidden rounded-card border border-border bg-surface-1 p-5 shadow-elevated lg:h-full">
      <div className="mb-4 flex w-full rounded-control bg-surface-2 p-1" role="group" aria-label="Room panel">
        <button
          type="button"
          aria-pressed={tab === "Youtube"}
          onClick={() => setTab("Youtube")}
          className={`min-h-11 flex-1 rounded-[10px] border text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
            tab === "Youtube"
              ? "border-border-strong bg-surface-1 text-text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          Search
        </button>
        <button
          type="button"
          aria-pressed={tab === "Chat"}
          onClick={() => setTab("Chat")}
          className={`min-h-11 flex-1 rounded-[10px] border text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
            tab === "Chat"
              ? "border-border-strong bg-surface-1 text-text-primary"
              : "border-transparent text-text-secondary hover:text-text-primary"
          }`}
        >
          Chat
        </button>
      </div>

      <div className="min-h-0 grow">
        {(tab == "Youtube" && <YtSearch roomId={roomId} />) ||
          (tab == "Chat" && <Chat roomId={roomId}/>)}
      </div>
    </div>
  );
}
