"use client";

import searchYouTube, {
  NextpagesearchYouTube,
} from "@/app/Actions/SearchAction";
import { useEffect, useState, UIEvent } from "react";
import { UpdatePlay } from "@/app/Actions/RoomAction";
import { IoSearchOutline } from "react-icons/io5";
import useDebounce from "@/app/hooks/UseDebouncing";

export default function YtSearch({ roomId }: { roomId: string }) {




  const [input, setInput] = useState("");
  const [result, setResult] = useState<any>([]);
  const [res, setRes] = useState<any>({});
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
      setResult((prevItems:any):any => [...prevItems, ...(newres?.items || [])]);
      setIsloading(false);
    }
  };

  useEffect(() => {
    const fnc = async () => {
      setIsloading(true);
      const res = await searchYouTube(input);
      setRes(res);
      setResult(res.items);
      setIsloading(false);
    };
    if (debouncedSearchTerm) fnc();
  }, [debouncedSearchTerm]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 px-3 pt-3">
        <div className="relative w-full">
          <input
            className="h-11 w-full rounded-xl border border-[#c7d7ec]/10 bg-[#090d16] pl-10 pr-3 text-sm text-[#eef2f8] shadow-[inset_0_2px_5px_rgba(0,0,0,0.28),0_1px_0_rgba(255,255,255,0.025)] outline-none placeholder:text-[#73829a] focus:border-[#72b8ff]/50"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type to search..."
          />
          <span className="absolute left-3 top-3 text-[#8290a5]">
            <IoSearchOutline size={20} />
          </span>
        </div>
      </div>
      <div
        className="flex min-h-0 grow flex-col overflow-y-auto p-2 [&::-webkit-scrollbar]:w-0"
        onScroll={handleScroll}
      >
        {result.map((e: any, i: any) => (
          <button
            type="button"
            onClick={() => {
              UpdatePlay(roomId, e.id);
            }}
            className="group my-1 flex min-h-[76px] w-full items-center gap-3 rounded-xl border border-transparent bg-transparent px-2 py-2 text-left transition duration-150 hover:border-[#c7d7ec]/8 hover:bg-[#171f31]"
            key={i}
          >
            <div className="h-[58px] w-[102px] shrink-0 overflow-hidden rounded-lg bg-[#090d16]">
              <img
                loading="lazy"
                src={e.thumbnail.thumbnails[0].url}
                className="h-full w-full object-cover"
                alt=""
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
              <div className="line-clamp-2 text-[13px] font-medium leading-[1.35] text-[#e2e8f1]">{e.title}</div>
              <div className="truncate text-xs text-[#8d99ad]">{e.shortBylineText.runs[0].text}</div>
            </div>
            <span className="shrink-0 text-xs font-medium text-[#abd1ff] opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">+ Play</span>
          </button>
        ))}
        {isloading && <div className="py-4 text-center text-xs text-[#8d99ad]">Loading videos…</div>}
        {!isloading && input && result.length === 0 && (
          <div className="py-8 text-center text-sm text-[#8d99ad]">No videos found.</div>
        )}
        {!input && result.length === 0 && (
          <div className="py-8 text-center text-sm text-[#73829a]">Search for a video to play together.</div>
        )}
      </div>
    </div>
  );
}
