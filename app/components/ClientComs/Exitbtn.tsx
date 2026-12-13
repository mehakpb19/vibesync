"use client";
import { useRouter } from "next/navigation";

export default function Exitbtn() {
  const router = useRouter();

  const handleExit = () => {
    localStorage.removeItem("roomid");
    localStorage.clear();
    router.replace("/login");
  };

  return (
    <button
      onClick={handleExit}
      type="button"
      className="flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-red-400/25 bg-red-600/90 px-2 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_4px_16px_rgba(220,38,38,0.25)] transition-all duration-200 hover:bg-red-600 active:scale-[0.98] sm:gap-2 sm:px-3.5 sm:text-sm"
    >
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
        <path d="M8 3.5H5.5A1.5 1.5 0 0 0 4 5v10a1.5 1.5 0 0 0 1.5 1.5H8M11 13l3-3-3-3M14 10H7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
      </svg>
      <span className="select-none">Exit Room</span>
    </button>
  );
}
