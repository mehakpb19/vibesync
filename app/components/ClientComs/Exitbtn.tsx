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
      className="min-h-11 rounded-control px-3 text-sm font-medium text-text-secondary hover:text-danger sm:px-4"
    >
      <span className="hidden sm:inline">Exit room</span>
      <span className="sm:hidden">Exit</span>
    </button>
  );
}
