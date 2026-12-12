"use client";

import Contorls from "../components/Contorls";
import YouTubePlayer from "@/app/components/YoutubePlayer";
import useRealtimeData from "@/app/Actions/RealtimedataAction";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adduser, removeUser } from "../Actions/RoomAction";
import Exitbtn from "@/app/components/ClientComs/Exitbtn";
import UserCounter from "@/app/components/ClientComs/UserCounter";
import { FaRegCopy } from "react-icons/fa6";
import { ToastContainer, Zoom, toast } from "react-toastify";
export default function Rompage({ roomid }: { roomid: string }) {
  const router = useRouter();
  if (/[A-Z]/.test(roomid)) {
    router.push(`/${roomid.toLocaleLowerCase()}`);
  }
  const { dataObject, loading } = useRealtimeData(roomid);

  // Track client hydration state to prevent HTML mismatch errors
  const [isMounted, setIsMounted] = useState(false);
  const [copied, setCopied] = useState(false);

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

  if (!isMounted || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-3 rounded-card border border-border bg-surface-1 px-5 py-3 text-sm font-medium text-text-secondary shadow-elevated">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-text-muted" />
          Joining room...
        </div>
      </div>
    );
  }
  if (!dataObject) {
    localStorage.clear();
    return null;
  }
  const usercount = dataObject.Users?.length ?? 0;
  return (
    <div className="relative z-10 flex min-h-screen w-full flex-col text-text-primary md:h-screen">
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
      <header className="sticky top-0 z-20 flex h-16 min-h-16 items-center border-b border-border bg-bg/90 px-4 backdrop-blur-xl sm:px-7">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface-1">
              <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            </div>
            <h1 className="text-xl font-semibold tracking-[-0.02em] text-text-primary">VibeSync</h1>
            <UserCounter usercount={usercount} />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(roomid);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1800);
                toast.success("Room ID copied");
              }}
              className="flex min-h-11 items-center gap-2 rounded-control border border-border bg-transparent px-3 text-sm font-medium text-text-primary hover:bg-surface-2 sm:px-4"
              aria-label={copied ? "Room ID copied" : `Copy room ID ${roomid}`}
            >
              <FaRegCopy aria-hidden="true" size={14} />
              <span>{copied ? "Copied" : "Copy room ID"}</span>
              <span className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-sm text-text-primary">
                {roomid}
              </span>
            </button>
            <Exitbtn />
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 px-4 py-4 sm:px-6 lg:h-[calc(100vh-64px)] lg:flex-none lg:py-3">
        <div className="grid w-full items-stretch gap-5 lg:h-full lg:grid-cols-[minmax(0,1fr)_380px]">
          <section className="flex min-w-0 flex-col gap-4 lg:h-full">
            <YouTubePlayer
              roomid={roomid}
              videoId={dataObject.videoId}
              startTime={dataObject.timestamp}
              isPlaying={dataObject.isPlaying}
            />
          </section>
          <Contorls roomId={roomid} />
        </div>
      </main>
    </div>
  );
}
