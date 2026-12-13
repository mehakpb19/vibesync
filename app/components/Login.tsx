"use client";
import CreateRoombtn from "@/app/components/ClientComs/CreateRoombtn";
import { useState } from "react";

const inputClassName =
  "h-11 w-full rounded-xl border border-white/[0.08] bg-[#080C14]/90 pl-10 pr-3.5 text-sm text-white shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)] transition-all duration-200 placeholder:text-slate-500 hover:border-white/[0.15] focus:border-sky-400/50 focus:outline-none focus:ring-2 focus:ring-sky-400/15";
const fieldLabelClassName =
  "mb-2 block text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400";
const sectionTitleClassName =
  "mb-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300";

export default function Login() {
  const [createUser, setCreateUser] = useState("");
  const [joinUser, setJoinUser] = useState("");
  const [roomId, setRoomId] = useState("");
  const [createError, setCreateError] = useState("");
  const [joinError, setJoinError] = useState("");

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[1fr_1px_1fr] md:gap-8">
      <section className="flex flex-col justify-between">
        <div>
          <h2 className={sectionTitleClassName}>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 text-sky-400"
            >
              <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
              <path d="M10 6.5v7M6.5 10h7" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
            </svg>
            Create a room
          </h2>
          <label htmlFor="create-display-name" className={fieldLabelClassName}>
            Display name
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            >
              <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
            </svg>
            <input
              id="create-display-name"
              className={inputClassName}
              type="text"
              placeholder="Enter your name"
              value={createUser}
              onChange={(event) => setCreateUser(event.target.value)}
            />
          </div>
          <div className="min-h-4 pt-1 text-xs text-[#d78f86]">
            {createError === "Enter User plz" && createError}
          </div>
          <div className="mt-4 space-y-2 rounded-xl border border-white/[0.05] bg-white/[0.02] p-3.5">
            <p className="flex items-center gap-2 text-xs text-slate-400">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-sky-400">
                <path d="M3 10h2l2-5 3 10 2-5h5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
              Real-time synchronized playback &amp; live chat
            </p>
            <p className="flex items-center gap-2 text-xs text-slate-400">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-sky-400">
                <path d="M7.5 12.5 12.5 7.5M6.25 8.75l-1.5 1.5a3.18 3.18 0 0 0 4.5 4.5l1.5-1.5m2.5-1.5 1.5-1.5a3.18 3.18 0 0 0-4.5-4.5l-1.5 1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
              </svg>
              Instant shareable room code generated on creation
            </p>
          </div>
        </div>
        <div>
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
        className="hidden w-px bg-gradient-to-b from-transparent via-white/10 to-transparent md:block"
      />

      <div
        aria-hidden="true"
        className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent md:hidden"
      />

      <section className="flex flex-col justify-between">
        <div>
          <h2 className={sectionTitleClassName}>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 text-sky-400"
            >
              <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.5" />
              <path d="M8 6.5 11.5 10 8 13.5M11 10h-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
            </svg>
            Join a room
          </h2>
          <label htmlFor="room-id" className={fieldLabelClassName}>
            Room ID
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            >
              <path d="M10 3 8 21M16 3l-2 18M4 9h16M3 15h16" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
            </svg>
            <input
              id="room-id"
              className={`${inputClassName} font-mono tracking-wider`}
              type="text"
              placeholder="Enter room ID"
              value={roomId}
              onChange={(event) => setRoomId(event.target.value)}
            />
          </div>
          <div className="min-h-4 pt-1 text-xs text-[#d78f86]">
            {joinError === "Enter RoomId plz" && joinError}
          </div>

          <label htmlFor="join-display-name" className={fieldLabelClassName}>
            Display name
          </label>
          <div className="relative">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            >
              <path d="M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
            </svg>
            <input
              id="join-display-name"
              className={inputClassName}
              type="text"
              placeholder="Enter your name"
              value={joinUser}
              onChange={(event) => setJoinUser(event.target.value)}
            />
          </div>
          <div className="min-h-4 pt-1 text-xs text-[#d78f86]">
            {joinError === "Enter User plz" && joinError}
            {joinError === "User alredy exit in the room" && joinError}
          </div>
        </div>
        <div>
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
