"use client";
import CreateRoombtn from "@/app/components/ClientComs/CreateRoombtn";
import { useState } from "react";

export default function Login() {
  const [roomId, setRoomId] = useState("");
  const [user, setUser] = useState("");
  const [error, setError] = useState("");
  
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col">
        <label className="mb-2 text-[11px] font-semibold uppercase tracking-[0.20em] text-[#7f8ba1]">Room ID</label>
        <input
          className="h-12 rounded-xl border border-white/[0.07] bg-[#090d16] px-4 text-sm text-[#f1f5fb] outline-none transition placeholder:text-[#66738a] focus:border-[#72b8ff]/55 focus:ring-4 focus:ring-[#72b8ff]/8"
          type="text"
          placeholder="Enter room ID"
          value={roomId}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setRoomId(e.target.value);
          }}
        />
        <div className="mt-2 min-h-5 text-xs text-[#d78f86]">
          {error == "Enter RoomId plz" && error}
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <label className="-mb-1 text-[11px] font-semibold uppercase tracking-[0.20em] text-[#7f8ba1]">Display name</label>
        <input
          className="h-12 rounded-xl border border-white/[0.07] bg-[#090d16] px-4 text-sm text-[#f1f5fb] outline-none transition placeholder:text-[#66738a] focus:border-[#72b8ff]/55 focus:ring-4 focus:ring-[#72b8ff]/8"
          type="text"
          placeholder="Enter your name"
          value={user}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setUser(e.target.value);
          }}
        />

        <div className="min-h-5 text-xs text-[#d78f86]">
          {error == "Enter User plz" && error}
          {error == "User alredy exit in the room" && error}
        </div>

        <CreateRoombtn
          join={true}
          text={"Join Room"}
          roomId={roomId}
          user={user}
          setError={setError}
        />

        <CreateRoombtn
          join={false}
          text={"Create Room"}
          roomId={roomId}
          user={user}
          setError={setError}
        />
      </div>
    </div>
  );
}
