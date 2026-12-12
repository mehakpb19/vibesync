"use client";
import { CreateRoomAction } from "@/app/Actions/RoomAction";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateRoombtn({
  join,
  primary,
  roomId,
  text,
  user,
  setError,
}: {
  join: boolean;
  primary: boolean;
  roomId: string;
  text: string;
  user: string;
  setError: (value: string) => void;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  return (
    <button
    
  type="button"
  onClick={async () => {
    if (isLoading) return;
    if (!user) {
      setError("Please enter your display name.")
      return
    }
    if (join && !roomId){
      setError("Please enter a room ID.")
      return
    }
    setIsLoading(true);
    try {
      const directRoomId = join
        ? await CreateRoomAction(roomId,user)
        : await CreateRoomAction(uniqueIdGenerator(),user);

      if (directRoomId == 'DONTGO') {
        setError("That name is already in use in this room.")
        return
      }
      router.push(`/${directRoomId}`);
      localStorage.setItem('roomid',directRoomId);
      localStorage.setItem('user',user);
    } finally {
      setIsLoading(false);
    }
}}

  disabled={isLoading}
  aria-busy={isLoading}
  className={`group flex min-h-11 w-full items-center justify-center gap-2 rounded-control border px-5 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-wait ${
    primary
      ? "border-primary bg-primary text-primary-fg hover:bg-primary-hover active:translate-y-px disabled:border-surface-2 disabled:bg-surface-2 disabled:text-text-secondary"
      : "border-border bg-transparent text-text-primary hover:bg-surface-2 active:translate-y-px disabled:border-border disabled:bg-surface-1 disabled:text-text-secondary"
  }`}
>
  <span>{isLoading ? (join ? "Joining room..." : "Creating room...") : text}</span>
  {!isLoading && <span aria-hidden="true">→</span>}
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
