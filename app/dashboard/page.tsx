"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { FluidSheet } from "@/app/components/ui/sheet";
import { Link } from "@/app/components/ui/link";
import { useNotices } from "@/src/hooks/useNotices";
import type {
  Department,
  Notice,
  NoticeCategory,
  SessionUser,
} from "@/src/types";
import { CATEGORY_LABEL, ROLE_LABELS } from "@/src/types";
import { DUMMY_DEPARTMENTS } from "@/src/lib/dummy-data";
import { hardNavigate } from "@/src/lib/utils";
import {
  formatDateTime,
  formatShortDate,
  getExpiryBadge,
} from "@/src/lib/date";
import {
  Search,
  Clock,
  LayoutDashboard,
  Calendar,
  Users,
  Plus,
  Building2,
  Shield,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Trash2,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const CATEGORY_STYLES: Record<NoticeCategory, string> = {
  TIMETABLE: "bg-primary/12 text-primary border-primary/20",
  EXAM_SCHEDULE:
    "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  CLUB_EVENT:
    "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
};

const CATEGORY_TABS: Array<{ value: NoticeCategory | undefined; label: string }> =
  [
    { value: undefined, label: "All" },
    { value: "TIMETABLE", label: "Timetables" },
    { value: "EXAM_SCHEDULE", label: "Exam Schedules" },
    { value: "CLUB_EVENT", label: "Club Events" },
  ];

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export default function DashboardPage() {
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [category, setCategory] = useState<NoticeCategory | undefined>(
    undefined
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const pathname = usePathname();

  const { notices, loading, error, refetch } = useNotices({
    search,
    department: departmentId || undefined,
    category,
  });

  useEffect(() => {
    let active = true;
    const rafId = requestAnimationFrame(() => {
      if (active) setNowMs(Date.now());
    });
    Promise.all([
      fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
        .then(async (r) => ({ status: r.status, data: r.ok ? await r.json() : null }))
        .catch(() => ({ status: 0, data: null })),
      fetch("/api/departments", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([meRes, deptData]) => {
      if (!active) return;
      if (meRes.status === 401) {
        hardNavigate("/login");
        return;
      }
      if (meRes.data?.user) {
        setUser(meRes.data.user);
      }
      setDepartments(deptData?.departments || DUMMY_DEPARTMENTS);
    });
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } finally {
      hardNavigate("/login");
    }
  };

  const handleCopy = (notice: Notice) => {
    const text = `${notice.title}\n\n${notice.body}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(notice.id);
    setTimeout(() => setCopiedId((prev) => (prev === notice.id ? null : prev)), 1800);
  };

  const handleArchive = async (notice: Notice) => {
    setArchiving(true);
    try {
      const res = await fetch(`/api/notices/${notice.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setSelectedNotice(null);
        refetch();
      }
    } finally {
      setArchiving(false);
    }
  };

  const canPublish = Boolean(
    user &&
      (user.role === "ADMIN" ||
        user.role === "DEPARTMENT_PUBLISHER" ||
        user.role === "CLUB_OFFICER")
  );

  const canArchiveSelected =
    selectedNotice &&
    user &&
    (user.role === "ADMIN" || user.id === selectedNotice.publisher.id);

  const hasActiveFilters = Boolean(search || departmentId || category);

  const sidebarNav = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-border/70 px-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
          <Building2 className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold tracking-tight text-foreground">
            Campus Board
          </div>
          <div className="truncate text-[11px] text-muted-foreground">
            Northwest University Kano
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3.5" aria-label="Primary navigation">
        <Link
          href="/dashboard"
          onClick={() => setMobileNavOpen(false)}
          className={`pressable flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium no-underline hover:no-underline ${
            pathname === "/dashboard"
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:bg-accent hover:text-foreground"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Notices
        </Link>

        {canPublish && (
          <Link
            href="/dashboard/notices/create"
            onClick={() => setMobileNavOpen(false)}
            className={`pressable flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium no-underline hover:no-underline ${
              pathname.startsWith("/dashboard/notices/create")
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Plus className="h-4 w-4" />
            Publish notice
          </Link>
        )}

        {user?.role === "ADMIN" && (
          <Link
            href="/admin"
            onClick={() => setMobileNavOpen(false)}
            className={`pressable flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium no-underline hover:no-underline ${
              pathname.startsWith("/admin")
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <Shield className="h-4 w-4" />
            Administration
          </Link>
        )}
      </nav>

      {/* Account footer */}
      <div className="border-t border-border/70 p-3.5 space-y-3">
        {user && (
          <div className="flex items-center gap-2.5 rounded-xl bg-secondary/60 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-semibold text-primary">
              {initials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-foreground">
                {user.name}
              </div>
              <div className="truncate text-[11px] text-muted-foreground">
                {ROLE_LABELS[user.role] || user.role}
              </div>
            </div>
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          className="w-full justify-start"
          disabled={signingOut}
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" />
          {signingOut ? "Signing out…" : "Sign out"}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col border-r border-border/80 bg-card/80">
        {sidebarNav}
      </aside>

      {/* Mobile fluid drawer */}
      <FluidSheet
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        title="Navigation"
      >
        <div className="-mx-6 -my-6 h-[calc(100%+3rem)]">{sidebarNav}</div>
      </FluidSheet>

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Translucent sticky header */}
        <header className="surface-glass sticky top-0 z-20">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden shrink-0"
                aria-label="Open navigation menu"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
                  Active notices
                </h1>
              </div>
              <span className="hidden sm:inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs tabular-nums text-secondary-foreground">
                {notices.length}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeToggle />
              {canPublish && (
                <Button size="sm" asChild>
                  <Link href="/dashboard/notices/create">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Publish notice</span>
                    <span className="sm:hidden">New</span>
                  </Link>
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="lg:hidden"
                disabled={signingOut}
                onClick={handleLogout}
                aria-label="Sign out"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {signingOut ? "Signing out…" : "Sign out"}
                </span>
              </Button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8 space-y-6">
          {/* Controls bar: Segmented categories + search + department */}
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Segmented category control */}
              <div
                role="tablist"
                aria-label="Filter by notice category"
                className="inline-flex w-full overflow-x-auto rounded-xl border border-border/80 bg-secondary/65 p-1 sm:w-auto"
              >
                {CATEGORY_TABS.map((tab) => {
                  const active = category === tab.value;
                  return (
                    <button
                      key={tab.label}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategory(tab.value)}
                      className={`pressable shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                        active
                          ? "border border-border/70 bg-card text-foreground shadow-xs dark:bg-primary/20 dark:border-primary/35 dark:text-foreground"
                          : "border border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Search & Department */}
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:w-60">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search notices…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-9 pl-9 pr-8 text-xs sm:text-sm"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <Select
                  aria-label="Filter by department"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  wrapperClassName="sm:w-48"
                  className="h-9 text-xs sm:text-sm"
                >
                  <option value="">All departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {hasActiveFilters && (
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  Showing{" "}
                  <strong className="font-mono tabular-nums text-foreground">
                    {notices.length}
                  </strong>{" "}
                  matching notice{notices.length === 1 ? "" : "s"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setDepartmentId("");
                    setCategory(undefined);
                  }}
                  className="font-medium text-primary hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {/* Error alert */}
          {error && (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3.5 text-sm text-destructive"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </div>
          )}

          {/* Notice Feed */}
          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-border/70 bg-card p-5 space-y-3 animate-pulse"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-5 w-24 rounded-md bg-muted" />
                    <div className="h-5 w-14 rounded-md bg-muted" />
                  </div>
                  <div className="h-5 w-3/4 rounded-md bg-muted" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-full rounded bg-muted" />
                    <div className="h-3.5 w-5/6 rounded bg-muted" />
                  </div>
                  <div className="flex justify-between pt-2">
                    <div className="h-3.5 w-28 rounded bg-muted" />
                    <div className="h-3.5 w-20 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : notices.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-muted-foreground">
                <Clock className="h-5 w-5" />
              </div>
              <h2 className="text-base font-semibold text-foreground">
                {hasActiveFilters
                  ? "No notices match these filters"
                  : "No active notices yet"}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                {hasActiveFilters
                  ? "Try clearing your search term or switching categories."
                  : "Published timetables, exam schedules, and club events will appear here."}
              </p>
              <div className="mt-6 flex items-center gap-3">
                {hasActiveFilters && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearch("");
                      setDepartmentId("");
                      setCategory(undefined);
                    }}
                  >
                    Clear filters
                  </Button>
                )}
                {canPublish && (
                  <Button asChild>
                    <Link href="/dashboard/notices/create">
                      <Plus className="h-4 w-4" />
                      Publish first notice
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {notices.map((notice) => {
                const exp = getExpiryBadge(notice.expiryDate, nowMs);
                return (
                  <article
                    key={notice.id}
                    onClick={() => setSelectedNotice(notice)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedNotice(notice);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    className="card-interactive group flex flex-col justify-between rounded-2xl border border-border/80 bg-card p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_STYLES[notice.category]}`}
                          >
                            {CATEGORY_LABEL[notice.category]}
                          </span>
                          {notice.department && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/50 px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                              <Building2 className="h-3 w-3" />
                              {notice.department.code}
                            </span>
                          )}
                          {notice.club && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                              <Users className="h-3 w-3" />
                              {notice.club.name}
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-mono text-[11px] tabular-nums ${
                            exp.urgent
                              ? "text-amber-600 dark:text-amber-400 font-medium"
                              : "text-muted-foreground"
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {exp.label}
                        </span>
                      </div>

                      <h2 className="mt-3.5 text-base font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                        {notice.title}
                      </h2>

                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {notice.body}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-secondary-foreground">
                          {initials(notice.publisher.name)}
                        </span>
                        <span className="truncate font-medium text-foreground/85">
                          {notice.publisher.name}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono tabular-nums">
                          {formatShortDate(notice.createdAt)}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Fluid spring-driven Notice Detail Sheet */}
      <FluidSheet
        open={Boolean(selectedNotice)}
        onClose={() => setSelectedNotice(null)}
        title={selectedNotice?.title}
        subtitle={
          selectedNotice
            ? `Published by ${selectedNotice.publisher.name} · ${formatShortDate(
                selectedNotice.createdAt
              )}`
            : undefined
        }
      >
        {selectedNotice && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${CATEGORY_STYLES[selectedNotice.category]}`}
              >
                {CATEGORY_LABEL[selectedNotice.category]}
              </span>
              {selectedNotice.department && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  {selectedNotice.department.name} (
                  <span className="font-mono">{selectedNotice.department.code}</span>)
                </span>
              )}
              {selectedNotice.club && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground">
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                  {selectedNotice.club.name}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-border/70 bg-background/70 p-4 text-sm leading-7 text-foreground whitespace-pre-wrap">
              {selectedNotice.body}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  Effective from
                </div>
                <div className="mt-1 font-mono text-xs font-medium tabular-nums text-foreground">
                  {formatDateTime(selectedNotice.startDate)}
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Expires on
                </div>
                <div className="mt-1 font-mono text-xs font-medium tabular-nums text-foreground">
                  {formatDateTime(selectedNotice.expiryDate)}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(selectedNotice)}
              >
                {copiedId === selectedNotice.id ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Copied text
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy notice
                  </>
                )}
              </Button>

              {canArchiveSelected && (
                <Button
                  variant="destructive"
                  size="sm"
                  disabled={archiving}
                  onClick={() => handleArchive(selectedNotice)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {archiving ? "Archiving…" : "Archive notice"}
                </Button>
              )}
            </div>
          </div>
        )}
      </FluidSheet>
    </div>
  );
}
