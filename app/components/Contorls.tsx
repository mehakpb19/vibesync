"use client";

import { useState } from "react";
import YtSearch from "./ClientComs/YtSearch";
import Chat from "./Chat";

export default function Contorls({roomId}:{roomId:string}) {
  const [tab, setTab] = useState("Youtube");

  return (
    <div className="flex h-[360px] w-full flex-col overflow-hidden rounded-2xl border border-[#c7d7ec]/8 bg-[#111827]/95 shadow-[0_20px_50px_rgba(0,0,0,0.32)] md:h-[360px] md:w-[390px]">
      {/* button */}
      <div className="relative flex w-full flex-wrap border-b border-[#c7d7ec]/8 bg-[#0c1220] p-1 text-sm">
        <label className="flex-1 text-center cursor-pointer">
          <input
            onClick={(e) => {
              setTab("Youtube");
            }}
            type="radio"
            name="radio"
            defaultChecked
            className="peer hidden"
          />
          <span className="flex items-center justify-center rounded-lg py-2.5 text-[#93a1b8] transition-all duration-300 peer-checked:bg-[#72b8ff]/12 peer-checked:text-[#abd1ff] peer-checked:font-semibold">
            Youtube
          </span>
        </label>

        <label className="flex-1 text-center cursor-pointer">
          <input
            onClick={(e) => {
              setTab("Chat");
            }}
            type="radio"
            name="radio"
            className="peer hidden"
          />
          <span className="flex items-center justify-center rounded-lg py-2.5 text-[#93a1b8] transition-all duration-300 peer-checked:bg-[#72b8ff]/12 peer-checked:text-[#abd1ff] peer-checked:font-semibold">
            Chat
          </span>
        </label>
      </div>

      {/* Content */}
      <div className="min-h-0 grow ">
        {(tab == "Youtube" && <YtSearch roomId={roomId} />) ||
          (tab == "Chat" && <Chat roomId={roomId}/>)}
      </div>
    </div>
  );
}
