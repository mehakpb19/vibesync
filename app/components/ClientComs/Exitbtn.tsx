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
      className="group cursor-pointer border-none bg-transparent p-0 outline-none"
    >
      <span className="flex h-10 items-center rounded-lg border border-[#d78f86]/60 bg-[#451d22] px-3 text-xs font-semibold text-[#ffe1e2] transition group-hover:border-[#da747a] group-hover:bg-[#b64f55] group-hover:text-white">
        <span className="select-none">Exit Room!</span>
      </span>
    </button>
  );
}
