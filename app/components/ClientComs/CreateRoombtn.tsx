"use client";
import { CreateRoomAction } from "@/app/Actions/RoomAction";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateRoombtn({
  join,
  roomId,
  text,
  user,
  setError,
}: {
  join: boolean;
  roomId: string;
  text: string;
  user: string;
  setError: (value: string) => void;
}) {
  const router = useRouter();
  const [isrunning, setIsRunning] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (isrunning) return;
        setIsRunning(true);
        setError("");
        const normalizedUser = user.trim();
        if (!normalizedUser) {
          setError("Enter User plz");
          setIsRunning(false);
          return;
        }
        if (join == true && !roomId) {
          setError("Enter RoomId plz");
          setIsRunning(false);
          return;
        }

        try {
          const directRoomId = join
            ? await CreateRoomAction(roomId, normalizedUser)
            : await CreateRoomAction(uniqueIdGenerator(), normalizedUser);
          if (directRoomId == "DONTGO") {
            setError("User already active in the room");
            return;
          }
          localStorage.setItem("roomid", directRoomId);
          localStorage.setItem("user", normalizedUser);
          router.push(`/${directRoomId}`);
        } catch (error) {
          console.error(`Failed to ${join ? "join" : "create"} room:`, error);
          setError(
            join
              ? "Unable to join room. Please try again."
              : "Unable to create room. Please try again.",
          );
        } finally {
          setIsRunning(false);
        }
      }}
      className={`group mt-6 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.99] ${
        join
          ? "border border-white/[0.08] bg-[#1B2436] text-white hover:border-sky-400/30 hover:bg-[#222D42]"
          : "bg-white text-[#080C14] hover:bg-slate-100 hover:shadow-[0_0_24px_rgba(255,255,255,0.18)]"
      }`}
    >
      <span className="select-none">{text}</span>
      <span
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5"
      >
        →
      </span>
    </button>
  );
}
const uniqueIdGenerator = (() => {
  let counter = 0;

  return () => {
    const shortTime = Date.now() % 1679616; // 1679616 is 26^4

    counter = (counter + 1) % 26;

    const timePart = shortTime.toString(36);
    const counterPart = counter.toString(36);

    return `${timePart}${counterPart}`;
  };
})();
