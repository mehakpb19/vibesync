"use client";
import CreateRoombtn from "@/app/components/ClientComs/CreateRoombtn";
import { useState } from "react";

const inputClassName =
  "h-12 w-full rounded-xl border border-white/[0.07] bg-[#090d16] px-4 text-sm text-[#f1f5fb] outline-none transition placeholder:text-[#66738a] focus:border-[#72b8ff]/55 focus:ring-4 focus:ring-[#72b8ff]/8";
const labelClassName =
  "text-[11px] font-semibold uppercase tracking-[0.20em] text-[#7f8ba1]";

export default function Login() {
  const [createUser, setCreateUser] = useState("");
  const [joinUser, setJoinUser] = useState("");
  const [roomId, setRoomId] = useState("");
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)]">
      <section className="flex flex-col gap-4">
        <h2 className={labelClassName}>Create a room</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="create-display-name" className={labelClassName}>
            Display name
          </label>
          <input
            id="create-display-name"
            className={inputClassName}
            type="text"
            placeholder="Enter your name"
            value={createUser}
            onChange={(event) => setCreateUser(event.target.value)}
          />
          <div className="min-h-4 text-xs text-[#d78f86]">
            {createError === "Enter User plz" && createError}
          </div>
        </div>
        <div className="mt-auto">
          <CreateRoombtn
            join={false}
            text="Create Room"
            roomId={roomId}
            user={createUser}
            setError={setCreateError}
          />
        </div>
      </section>

      <div
        aria-hidden="true"
        className="h-px bg-white/10 md:h-full"
      />

      <section className="flex flex-col gap-4">
        <h2 className={labelClassName}>Join a room</h2>
        <div className="flex flex-col gap-2">
          <label htmlFor="room-id" className={labelClassName}>
            Room ID
          </label>
          <input
            id="room-id"
            className={inputClassName}
            type="text"
            placeholder="Enter room ID"
            value={roomId}
            onChange={(event) => setRoomId(event.target.value)}
          />
          <div className="min-h-4 text-xs text-[#d78f86]">
            {joinError === "Enter RoomId plz" && joinError}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="join-display-name" className={labelClassName}>
            Display name
          </label>
          <input
            id="join-display-name"
            className={inputClassName}
            type="text"
            placeholder="Enter your name"
            value={joinUser}
            onChange={(event) => setJoinUser(event.target.value)}
          />
          <div className="min-h-4 text-xs text-[#d78f86]">
            {joinError === "Enter User plz" && joinError}
            {joinError === "User alredy exit in the room" && joinError}
          </div>
        </div>
        <div className="mt-auto">
          <CreateRoombtn
            join={true}
            text="Join Room"
            roomId={roomId}
            user={joinUser}
            setError={setJoinError}
          />
        </div>
      </section>
    </div>
  );
}
