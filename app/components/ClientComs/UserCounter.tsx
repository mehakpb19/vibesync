"use client";
export default function UserCounter({usercount}:{usercount:number}) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[10px] font-medium text-slate-300 sm:gap-2 sm:px-2.5 sm:text-xs">
      <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
      {usercount} active
    </div>
  );
}
