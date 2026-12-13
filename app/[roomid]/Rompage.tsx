"use client";

import Contorls from "../components/Contorls";
import YouTubePlayer from "@/app/components/YoutubePlayer";
import useRealtimeData from "@/app/Actions/RealtimedataAction";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adduser, removeUser, updateIspalying } from "../Actions/RoomAction";
import Exitbtn from "@/app/components/ClientComs/Exitbtn";
import UserCounter from "./../components/ClientComs/UserCounter";
import { ToastContainer, Zoom, toast } from "react-toastify";
export default function Rompage({ roomid }: { roomid: string }) {
  const router = useRouter();
  if (/[A-Z]/.test(roomid)) {
    router.push(`/${roomid.toLocaleLowerCase()}`);
  }
  const { dataObject, loading } = useRealtimeData(roomid);

  // Track client hydration state to prevent HTML mismatch errors
  const [isMounted, setIsMounted] = useState(false);

  // Setup refs for persistent effects
  const hasAddedRef = useRef(false);
  const unmountTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setIsMounted(true);

    // Securely initialize localStorage only on the client
    let user = localStorage.getItem("user");
    if (!user || !localStorage.getItem("roomid")) {
      user = "user" + Math.floor(Math.random() * 1000);
      localStorage.setItem("roomid", roomid);
      localStorage.setItem("user", user);
    }

    const addtheuser = () => {
      adduser(roomid, user);
    };

    const removetheuser = () => {
      removeUser(roomid, user);
    };

    // Strict Mode / Re-mount Protection logic
    if (unmountTimeoutRef.current) {
      clearTimeout(unmountTimeoutRef.current);
    }

    if (!hasAddedRef.current) {
      addtheuser();
      hasAddedRef.current = true;
    }

    const handleTabClose = () => {
      removetheuser();
    };

    window.addEventListener("beforeunload", handleTabClose);
    window.addEventListener("pagehide", handleTabClose);

    return () => {
      window.removeEventListener("beforeunload", handleTabClose);
      window.removeEventListener("pagehide", handleTabClose); // Fixed bug: was addEventListener in your cleanup

      unmountTimeoutRef.current = setTimeout(() => {
        removetheuser();
        hasAddedRef.current = false;
      }, 50);
    };
  }, [roomid]);

  if (!isMounted || loading) return (
    <div className="grid min-h-screen w-full place-items-center bg-[#080C14] text-sm tracking-[0.2em] text-slate-400">
      SYNCING
    </div>
  );
  if (!dataObject) {
    localStorage.clear();
    return null;
  }
  const usercount = Array.isArray(dataObject.Users) ? dataObject.Users.length : 0;
  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#080C14] text-white lg:h-screen lg:overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/3 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/[0.04] blur-3xl"
      />
      <ToastContainer
        position="bottom-center"
        autoClose={2000}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        limit={1}
        draggable
        pauseOnHover={false}
        theme="dark"
        transition={Zoom}
      />
      <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#080C14]/85 px-3 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111722] shadow-[0_0_20px_rgba(86,168,245,0.12)]">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-5 w-5">
              <circle cx="10" cy="10" r="8" stroke="#56A8F5" strokeOpacity="0.8" />
              <circle cx="10" cy="10" r="3" fill="#56A8F5" />
            </svg>
          </div>
          <h1 className="shrink-0 text-lg font-bold tracking-tight text-white sm:text-xl">
            Vibe<span className="text-[#56A8F5]">Sync</span>
          </h1>
          <span aria-hidden="true" className="hidden h-4 w-px bg-white/10 sm:block" />
          <UserCounter usercount={usercount} />
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            title="Copy room code"
            aria-label={`Copy room code ${roomid}`}
            onClick={async () => {
              await navigator.clipboard.writeText(roomid);
              toast.success("Room code copied");
            }}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111722] px-2 text-xs font-medium text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-sky-400/30 hover:bg-[#1B2436] hover:text-white active:scale-[0.98] sm:gap-2 sm:px-3.5 sm:text-sm"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
              <rect x="7" y="6" width="9" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
              <path d="M12.5 6V4.5A1.5 1.5 0 0 0 11 3H5.5A1.5 1.5 0 0 0 4 4.5v8A1.5 1.5 0 0 0 5.5 14H7" stroke="currentColor" strokeWidth="1.4" />
            </svg>
            <span>Copy ID</span>
          </button>
          <Exitbtn />
        </div>
      </header>

      <main className="relative grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 sm:gap-5 sm:p-5 lg:grid-cols-[1fr_380px] xl:grid-cols-[1fr_420px]">
        <section className="relative flex h-full min-h-[240px] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B101B] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.07),0_24px_64px_-12px_rgba(0,0,0,0.85)] sm:min-h-[360px]">
          <YouTubePlayer
            roomid={roomid}
            videoId={dataObject.videoId}
            startTime={dataObject.timestamp}
            isPlaying={dataObject.isPlaying}
          />
        </section>
        <aside className="min-h-0">
          <Contorls roomId={roomid} />
        </aside>
      </main>
    </div>
  );
}
