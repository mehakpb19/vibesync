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
      className="group border-none bg-transparent p-0 outline-none cursor-pointer"
    >
      <span className="flex h-10 items-center rounded-lg border border-[#c7d7ec]/10 px-3 text-xs font-semibold text-[#aeb9ca] transition group-hover:border-[#d78f86]/30 group-hover:bg-[#d78f86]/10 group-hover:text-[#e6b2aa]">
        <span className="select-none">Exit Room!</span>
      </span>
    </button>
  );
}
