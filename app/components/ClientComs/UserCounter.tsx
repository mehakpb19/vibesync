"use client";
export default function UserCounter({usercount}:{usercount:number}) {
  return (
    <div className="relative mt-1 flex h-5 items-center rounded-full border border-[#c7d7ec]/8 bg-[#171f31] pl-4 pr-2 text-[10px] font-medium text-[#9aa7bd]">
      <span className="absolute h-1.5 w-1.5 left-1 rounded-full bg-[#62b49a]"></span>
      {usercount} active
    </div>
  );
}
