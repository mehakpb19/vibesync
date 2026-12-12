import Login from "@/app/components/Login";

export default function Page() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      <section className="relative z-10 w-full max-w-[420px]">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-control border border-border bg-surface-1 shadow-elevated">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          </div>
          <h1 className="text-[40px] font-semibold tracking-[-0.02em] text-text-primary">VibeSync</h1>
          <p className="mt-2 text-base text-text-secondary">Listen together, from anywhere.</p>
        </div>
        <Login />
      </section>
    </main>
  );
}