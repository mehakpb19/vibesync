import { toast } from "react-toastify";

export default function Copybtn({ roomid }: { roomid: string }) {
  return (
    <button
      type="button"
      title="Copy room code"
      aria-label={`Copy room code ${roomid}`}
      onClick={async () => {
        await navigator.clipboard.writeText(roomid);
        await toast.success("Room code copied", {
          toastId: "copy-room-id",
        });
      }}
      className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111722] px-2 text-xs font-medium text-slate-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-200 hover:border-sky-400/30 hover:bg-[#1B2436] hover:text-white active:scale-[0.98] sm:gap-2 sm:px-3.5 sm:text-sm"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        fill="none"
        className="h-4 w-4"
      >
        <rect
          x="7"
          y="6"
          width="9"
          height="11"
          rx="1.5"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M12.5 6V4.5A1.5 1.5 0 0 0 11 3H5.5A1.5 1.5 0 0 0 4 4.5v8A1.5 1.5 0 0 0 5.5 14H7"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
      <span>Copy ID</span>
    </button>
  );
}
