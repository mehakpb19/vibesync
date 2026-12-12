export default function loading() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="flex items-center gap-3 rounded-card border border-border bg-surface-1 px-5 py-3 text-sm font-medium text-text-secondary shadow-elevated">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-text-muted" />
        Opening room...
      </div>
    </div>
  );
}