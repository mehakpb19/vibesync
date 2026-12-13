"use client";

import Contorls from "../components/Contorls";
import YouTubePlayer from "@/app/components/YoutubePlayer";
import useRealtimeData from "@/app/Actions/RealtimedataAction";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adduser, removeUser, updateIspalying } from "../Actions/RoomAction";
import Exitbtn from "@/app/components/ClientComs/Exitbtn";
import UserCounter from "./../components/ClientComs/UserCounter";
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
    <div className="grid h-screen w-full place-items-center bg-[#090f1b] text-sm tracking-[0.2em] text-[#93a1b8]">
      SYNCING
    </div>
  );
  if (!dataObject) {
    localStorage.clear();
    return null;
  }
  const usercount = dataObject.Users?.length ?? 0;
  return (
    <div className="relative h-full w-full flex flex-col overflow-hidden">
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
      <div className="z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-[#c7d7ec]/8 bg-[#101722]/95 px-4 md:px-7 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
        <div className="flex items-center gap-3">
          <div className="relative grid h-10 w-10 place-items-center rounded-[12px] border border-[#72b8ff]/20 bg-[#151d2c] shadow-[0_0_22px_rgba(74,151,226,0.10),inset_0_1px_0_rgba(255,255,255,0.08)]">
            <span className="h-5 w-5 rounded-full border border-[#72b8ff]/75" />
            <span className="absolute h-2 w-2 rounded-full bg-[#e8c66d] shadow-[0_0_10px_rgba(232,198,109,0.75)]" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl text-[#f3f6fb] font-semibold tracking-[-0.035em]">Vibe<span className="text-[#72b8ff]">Sync</span></h1>
            <UserCounter usercount={usercount} />
          </div>
        </div>

        <div className="flex h-full items-center gap-2 md:gap-3">
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(roomid);
              toast.success("RoomId copyed!!");
            }}
            className="flex h-10 items-center rounded-lg border border-[#72b8ff]/25 bg-[#72b8ff]/10 px-3 text-xs font-semibold text-[#abd1ff] transition hover:border-[#72b8ff]/50 hover:bg-[#72b8ff]/18 md:px-4"
          >
            Copy ID
          </button>
          <Exitbtn />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto bg-[radial-gradient(circle_at_25%_20%,rgba(199,164,91,0.06),transparent_28%),radial-gradient(circle_at_82%_75%,rgba(91,108,128,0.11),transparent_28%)]">
        <div className="mx-auto flex min-h-full max-w-[1180px] flex-col items-center justify-center gap-4 p-3 md:flex-row md:gap-5 md:p-6">
          <YouTubePlayer
            roomid={roomid}
            videoId={dataObject.videoId}
            startTime={dataObject.timestamp}
            isPlaying={dataObject.isPlaying}
          />
          <Contorls roomId={roomid} />
        </div>
      </div>
    </div>
  );
}
