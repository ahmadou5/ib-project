export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-background p-6 lg:pl-72">
      <div className="mx-auto max-w-5xl space-y-6 animate-pulse">
        <div className="h-10 w-56 rounded-xl bg-muted" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-44 rounded-2xl border border-border/70 bg-card p-5 space-y-3"
            >
              <div className="h-5 w-24 rounded-md bg-muted" />
              <div className="h-5 w-3/4 rounded-md bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
