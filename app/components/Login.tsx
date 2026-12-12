"use client";
import CreateRoombtn from "@/app/components/ClientComs/CreateRoombtn";
import { useState } from "react";

export default function Login() {
  const [roomId, setRoomId] = useState("");
  const [user, setUser] = useState("");
  const [error, setError] = useState("");
  const canJoin = roomId.length > 0;

  return (
    <div className="flex flex-col gap-6 rounded-card border border-border bg-surface-1 p-6 shadow-elevated sm:p-8">
      <div className="flex flex-col gap-2">
        <label
          className="text-xs font-semibold uppercase tracking-[0.08em] text-text-secondary"
          htmlFor="room-id"
        >
          Room ID{" "}
          <span className="normal-case tracking-normal">(optional)</span>
        </label>
        <input
          id="room-id"
          className="h-12 w-full rounded-control border border-border-strong bg-surface-2 px-4 text-base text-text-primary outline-none placeholder:text-text-secondary"
          type="text"
          placeholder="Paste a room ID to join"
          value={roomId}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setRoomId(e.target.value);
            if (error) setError("");
          }}
        />
        <p className="text-sm text-text-secondary">
          Leave this blank to start a new room.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label
          className="text-xs font-semibold uppercase tracking-[0.08em] text-text-secondary"
          htmlFor="display-name"
        >
          Display name
        </label>
        <input
          id="display-name"
          className="h-12 w-full rounded-control border border-border-strong bg-surface-2 px-4 text-base text-text-primary outline-none placeholder:text-text-secondary"
          type="text"
          placeholder="What should we call you?"
          value={user}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setUser(e.target.value);
            if (error) setError("");
          }}
        />
        {error && (
          <p className="text-sm font-medium text-text-secondary" role="alert">
            {error}
          </p>
        )}
      </div>

      <div className="grid gap-3 pt-1">
        <CreateRoombtn
          join={canJoin}
          primary={true}
          text={canJoin ? "Join room" : "Create room"}
          roomId={roomId}
          user={user}
          setError={setError}
        />
        <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.08em] text-text-secondary">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>
        <CreateRoombtn
          join={!canJoin}
          primary={false}
          text={canJoin ? "Create room instead" : "Join room"}
          roomId={roomId}
          user={user}
          setError={setError}
        />
      </div>
    </div>
  );
}
