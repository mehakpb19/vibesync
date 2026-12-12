"use client";
export default function UserCounter({usercount}:{usercount:number}) {
  return (
    <div className="flex min-h-8 items-center gap-2 rounded-full border border-border bg-surface-1 px-3 text-sm font-medium text-text-primary">
      <span className="h-2 w-2 animate-[status-pulse_2s_ease-in-out_infinite] rounded-full bg-accent" />
      <span>{usercount} {usercount === 1 ? "listener" : "listeners"} active</span>
    </div>
  );
}
