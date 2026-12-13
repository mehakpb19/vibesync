import Login from "@/app/components/Login";

export default function Page() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#070a12] px-4 py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-12%,rgba(52,211,153,0.10),transparent_26%),radial-gradient(circle_at_86%_88%,rgba(49,115,255,0.10),transparent_24%),linear-gradient(135deg,rgba(255,255,255,0.018),transparent_38%)]" />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#69a4ff]/5" />
      <div className="absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]" />
      <main className="relative z-10 w-full max-w-[760px]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px] border border-[#74b7ff]/25 bg-[linear-gradient(145deg,#17233a,#0b101c)] shadow-[0_0_35px_rgba(66,145,255,0.14),inset_0_1px_0_rgba(255,255,255,0.12)]">
            <div className="relative h-7 w-7">
              <span className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#72b8ff]/80 shadow-[0_0_10px_rgba(114,184,255,0.45)]" />
              <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8c66d] shadow-[0_0_14px_rgba(232,198,109,0.75)]" />
              <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-[#77e8c2] shadow-[0_0_8px_rgba(119,232,194,0.9)]" />
            </div>
          </div>
          <h1 className="text-[38px] font-semibold leading-none tracking-[-0.055em] text-[#f5f7fb]">
            Vibe<span className="text-[#72b8ff]">Sync</span>
          </h1>
          <p className="mt-3 text-sm text-[#8d99ad]">Listen together, wherever you are.</p>
        </div>
        <section className="rounded-[22px] border border-white/[0.07] bg-[#101722]/95 p-5 shadow-[0_35px_90px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.035)] backdrop-blur-xl sm:p-7">
          <Login />
        </section>
      </main>
    </div>
  );
}