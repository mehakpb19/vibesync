"use client";

import searchYouTube, {
  NextpagesearchYouTube,
} from "@/app/Actions/SearchAction";
import { useEffect, useState } from "react";
import type { UIEvent } from "react";
import Image from "next/image";
import { updateVideoPlayback } from "@/app/Actions/PlayerSyncClient";
import type {
  YouTubeSearchResponse,
  YouTubeVideoItem,
} from "@/app/Actions/types/yotube";
import useDebounce from "@/app/hooks/UseDebouncing";

export default function YtSearch({ roomId }: { roomId: string }) {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<YouTubeVideoItem[]>([]);
  const [res, setRes] = useState<YouTubeSearchResponse | null>(null);
  const [isloading, setIsloading] = useState(false);
  const debouncedSearchTerm = useDebounce(input, 500);

  const handleScroll = async (e: UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isAtBottom =
      target.scrollHeight - target.scrollTop === target.clientHeight;

    if (isAtBottom) {
      setIsloading(true);
      const newres = await NextpagesearchYouTube(res);
      setRes(newres);
      setResult((prevItems) => [...prevItems, ...newres.items]);
      setIsloading(false);
    }
  };

  useEffect(() => {
    if (!debouncedSearchTerm || debouncedSearchTerm !== input) return;

    const fnc = async () => {
      setIsloading(true);
      const response = await searchYouTube(debouncedSearchTerm);
      setRes(response);
      setResult(response.items);
      setIsloading(false);
    };
    void fnc();
  }, [debouncedSearchTerm, input]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 p-3.5 pb-2">
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          >
            <circle cx="8.75" cy="8.75" r="5.75" stroke="currentColor" strokeWidth="1.5" />
            <path d="m13 13 4 4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
          </svg>
          <input
            className="h-10 w-full rounded-xl border border-white/[0.08] bg-[#080C14]/90 pl-10 pr-3.5 text-sm text-white shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)] transition-all placeholder:text-slate-500 hover:border-white/[0.15] focus:border-sky-400/50 focus:outline-none focus:ring-2 focus:ring-sky-400/15"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type to search..."
          />
        </div>
      </div>
      {result.length > 0 ? (
        <div
          className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3.5 pb-3.5 [&::-webkit-scrollbar]:w-1"
          onScroll={handleScroll}
        >
          {result.map((e, i) => (
            <button
              type="button"
              onClick={() => {
                void updateVideoPlayback(roomId, e.id).catch((error: unknown) => {
                  console.error("Failed to update video:", error);
                });
              }}
              className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent bg-white/[0.02] p-2 text-left transition-all hover:border-white/[0.08] hover:bg-[#1B2436]/80"
              key={`${e.id}-${i}`}
            >
              <Image
                loading="lazy"
                src={e.thumbnail.thumbnails[0].url}
                width={120}
                height={68}
                unoptimized
                className="aspect-video w-24 shrink-0 rounded-lg bg-[#080C14] object-cover ring-1 ring-white/10"
                alt=""
              />
              <div className="min-w-0 flex-1">
                <div className="line-clamp-2 text-xs font-medium leading-snug text-slate-200 group-hover:text-white sm:text-sm">
                  {e.title}
                </div>
                <div className="mt-1 truncate text-[11px] text-slate-400">
                  {e.shortBylineText.runs[0].text}
                </div>
              </div>
            </button>
          ))}
          {isloading && (
            <div className="py-4 text-center text-xs text-slate-400">
              Loading videos…
            </div>
          )}
        </div>
      ) : !input ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-sky-400/80">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
              <path d="M9 5.75v12.5L19 12 9 5.75Z" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.5" />
              <path d="M5 7v10" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
          </div>
          <p className="text-sm font-medium text-slate-300">
            Search for a video to play together
          </p>
          <p className="mt-1 max-w-[240px] text-xs text-slate-500">
            Find YouTube tracks or videos and sync playback instantly.
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center text-sm text-slate-400">
          {isloading ? "Searching videos…" : "No videos found."}
        </div>
      )}
    </div>
  );
}
