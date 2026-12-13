"use client";
export default function UserCounter({usercount}:{usercount:number}) {
  return (
    <div className="relative mt-1 flex h-5 items-center rounded-full border border-[#c7d7ec]/10 bg-[#171f31] pl-4 pr-2 text-[10px] font-medium text-[#d5deeb]">
      <span className="absolute left-1 h-1.5 w-1.5 rounded-full bg-[#62b49a]"></span>
      {usercount} active
    </div>
  );
}
