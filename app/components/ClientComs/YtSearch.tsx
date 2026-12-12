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
    <div className="flex flex-col h-full">
      <div className="flex px-2 pt-2">
        <div className="relative w-full">
          <input
            className="h-12 w-full rounded-control border border-border-strong bg-surface-2 pr-3 pl-10 text-base text-text-primary shadow-inner outline-none placeholder:text-text-secondary"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search or paste a link"
            aria-label="Search or paste a link"
          />
          <span className="absolute left-3 top-3 text-text-secondary">
            <IoSearchOutline size={20} />
          </span>
        </div>
      </div>
      <div
        className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto p-2"
        onScroll={handleScroll}
      >
        {result.map((e:any, i:any) => (
          <button
            onClick={() => {
              UpdatePlay(roomId, e.id);
            }}
            className="group my-1.5 flex min-h-[76px] w-full items-center gap-3 rounded-control border border-border bg-surface-2 p-2 text-text-primary hover:border-border-strong hover:bg-surface-1"
            key={i}
            aria-label={`Play ${e.title}`}
          >
            <div className="h-[54px] w-24 shrink-0 overflow-hidden rounded-md bg-surface-1">
              <img
                loading="lazy"
                src={e.thumbnail.thumbnails[0].url}
                className="h-full w-full object-cover"
                alt=""
              />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="line-clamp-2 text-sm font-semibold leading-5 text-text-primary">{e.title}</div>
              <div className="mt-1 truncate text-sm text-text-secondary">{e.shortBylineText.runs[0].text}</div>
            </div>
            <span className="shrink-0 rounded-md bg-surface-1 px-2 py-1 text-sm font-medium text-text-secondary group-hover:text-text-primary">
              + Play
            </span>
          </button>
        ))}
        {isloading && (
          <div className="flex items-center gap-2 py-4 text-sm text-text-secondary" role="status">
            <span className="h-2 w-2 animate-pulse rounded-full bg-text-muted" />
            Searching YouTube...
          </div>
        )}
        {!isloading && result.length === 0 && (
          <div className="flex min-h-[190px] flex-1 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-card border border-border bg-surface-2 text-text-secondary">
              <IoSearchOutline size={22} />
            </div>
            <h2 className="text-xl font-semibold text-text-primary">
              {input.trim() ? "No tracks found" : "Find a track to sync"}
            </h2>
            <p className="mt-2 max-w-[280px] text-sm leading-relaxed text-text-secondary">
              Search YouTube tracks or paste a video link to play together.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
