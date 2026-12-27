"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { FluidSheet } from "@/app/components/ui/sheet";
import { useNotices } from "@/src/hooks/useNotices";
import type { Department, Notice, NoticeCategory } from "@/src/types";
import { CATEGORY_LABEL } from "@/src/types";
import { DUMMY_DEPARTMENTS } from "@/src/lib/dummy-data";
import {
  formatDateTime,
  formatShortDate,
  getExpiryBadge,
} from "@/src/lib/date";
import {
  Search,
  Clock,
  Calendar,
  Users,
  Building2,
  X,
  ArrowUpRight,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
  LogIn,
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

function PublicNoticesBoard() {
  const searchParams = useSearchParams();
  const initialNoticeParam = searchParams.get("notice");

  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [category, setCategory] = useState<NoticeCategory | undefined>(
    undefined
  );
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);
  const [didOpenInitial, setDidOpenInitial] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number | null>(null);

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
    fetch("/api/departments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setDepartments(data?.departments || DUMMY_DEPARTMENTS);
      })
      .catch(() => {
        if (active) setDepartments(DUMMY_DEPARTMENTS);
      });
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Support deep-linking from landing preview (?notice=<id>)
  const matchedDeepLink =
    !didOpenInitial && initialNoticeParam
      ? notices.find((n) => String(n.id) === initialNoticeParam) ?? null
      : null;

  const activeSheetNotice = selectedNotice ?? matchedDeepLink;

  const closeSheet = () => {
    setSelectedNotice(null);
    setDidOpenInitial(true);
  };

  const handleCopy = (notice: Notice) => {
    const text = `${notice.title}\n\n${notice.body}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(notice.id);
    setTimeout(
      () => setCopiedId((prev) => (prev === notice.id ? null : prev)),
      1800
    );
  };

  const hasActiveFilters = Boolean(search || departmentId || category);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Translucent Floating Guest Header */}
      <header className="surface-glass sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/"
              className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <Building2 className="h-4 w-4" />
              </div>
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-foreground sm:text-base">
                <span className="sm:hidden">Campus Board</span>
                <span className="hidden sm:inline">Campus Notice Board</span>
              </span>
            </Link>

            <span className="hidden h-4 w-px bg-border sm:block" />
            <span className="hidden rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground sm:inline-flex">
              Guest view
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">
                <LogIn className="h-3.5 w-3.5" />
                <span>Sign in</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 space-y-6">
        {/* Page Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
                Campus notices
              </h1>
              <span className="inline-flex items-center rounded-full bg-secondary px-2.5 py-0.5 font-mono text-xs tabular-nums text-secondary-foreground">
                {notices.length}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Northwest University Kano · Active timetables, examination
              schedules, and student club events.
            </p>
          </div>

          <p className="text-xs text-muted-foreground">
            Staff or club officer?{" "}
            <Link
              href="/login"
              className="font-medium text-primary hover:underline"
            >
              Sign in to publish
            </Link>
          </p>
        </div>

        {/* Filter Bar */}
        <div className="space-y-3">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Segmented category control */}
            <div
              role="tablist"
              aria-label="Filter notices by category"
              className="inline-flex w-full overflow-x-auto rounded-xl border border-border/80 bg-secondary/65 p-1 md:w-auto"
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
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search notices, courses, clubs…"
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
                wrapperClassName="sm:w-52"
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

        {/* Notice Grid */}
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
                : "No active notices right now"}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
              {hasActiveFilters
                ? "Try clearing your search term or switching categories."
                : "New timetables, exam schedules, and club events will appear here as soon as they are published."}
            </p>
            {hasActiveFilters && (
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setSearch("");
                  setDepartmentId("");
                  setCategory(undefined);
                }}
              >
                Clear filters
              </Button>
            )}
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
                    <div className="flex min-w-0 items-center gap-2">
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

      <footer className="border-t border-border/80 bg-card/40 py-6 mt-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span>Campus Notice Board · Northwest University Kano</span>
          <div className="flex items-center gap-5">
            <Link href="/" className="hover:text-foreground transition-colors">
              Overview
            </Link>
            <Link
              href="/login"
              className="hover:text-foreground transition-colors"
            >
              Publisher sign in
            </Link>
          </div>
        </div>
      </footer>

      {/* Read-only Fluid Notice Detail Sheet */}
      <FluidSheet
        open={Boolean(activeSheetNotice)}
        onClose={closeSheet}
        title={activeSheetNotice?.title}
        subtitle={
          activeSheetNotice
            ? `Published by ${activeSheetNotice.publisher.name} · ${formatShortDate(
                activeSheetNotice.createdAt
              )}`
            : undefined
        }
      >
        {activeSheetNotice && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium ${CATEGORY_STYLES[activeSheetNotice.category]}`}
              >
                {CATEGORY_LABEL[activeSheetNotice.category]}
              </span>
              {activeSheetNotice.department && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground">
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                  {activeSheetNotice.department.name} (
                  <span className="font-mono">
                    {activeSheetNotice.department.code}
                  </span>
                  )
                </span>
              )}
              {activeSheetNotice.club && (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground">
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                  {activeSheetNotice.club.name}
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-border/70 bg-background/70 p-4 text-sm leading-7 text-foreground whitespace-pre-wrap">
              {activeSheetNotice.body}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  Effective from
                </div>
                <div className="mt-1 font-mono text-xs font-medium tabular-nums text-foreground">
                  {formatDateTime(activeSheetNotice.startDate)}
                </div>
              </div>

              <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Expires on
                </div>
                <div className="mt-1 font-mono text-xs font-medium tabular-nums text-foreground">
                  {formatDateTime(activeSheetNotice.expiryDate)}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleCopy(activeSheetNotice)}
              >
                {copiedId === activeSheetNotice.id ? (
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

              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Sign in to manage</Link>
              </Button>
            </div>
          </div>
        )}
      </FluidSheet>
    </div>
  );
}

export default function NoticesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background p-6">
          <div className="mx-auto max-w-6xl space-y-6 animate-pulse">
            <div className="h-10 w-56 rounded-xl bg-muted" />
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-44 rounded-2xl border border-border/70 bg-card p-5"
                />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <PublicNoticesBoard />
    </Suspense>
  );
}

