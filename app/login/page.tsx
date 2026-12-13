import Login from "@/app/components/Login";

export default function Page() {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#080C14] px-4 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[20%] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-500/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05] [mask-image:radial-gradient(circle,black_30%,transparent_72%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05] [mask-image:radial-gradient(circle,black_30%,transparent_72%)]"
      />
      <main className="relative z-10 w-full max-w-[780px]">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#0F1624]/90 shadow-[0_0_30px_rgba(96,165,250,0.15)]">
            <div className="relative h-7 w-7">
              <span className="absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#60A5FA]/80 shadow-[0_0_10px_rgba(96,165,250,0.35)]" />
              <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#56A8F5] shadow-[0_0_12px_rgba(86,168,245,0.65)]" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Vibe<span className="text-[#56A8F5]">Sync</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Listen together, wherever you are.
          </p>
        </header>
        <section className="rounded-2xl border border-white/[0.08] bg-[#111722]/85 p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_24px_64px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-8">
          <Login />
        </section>
      </main>
    </div>
  );
}