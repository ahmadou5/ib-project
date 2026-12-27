"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Building2, Users, ArrowUpRight, Clock } from "lucide-react";
import type { Notice, NoticeCategory } from "@/src/types";
import { CATEGORY_LABEL } from "@/src/types";
import { DUMMY_DEPARTMENTS, DUMMY_NOTICES } from "@/src/lib/dummy-data";
import { formatMonthDay, getExpiryBadge } from "@/src/lib/date";

const CATEGORY_BADGE: Record<NoticeCategory, string> = {
  TIMETABLE: "bg-primary/12 text-primary border-primary/20",
  EXAM_SCHEDULE:
    "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  CLUB_EVENT:
    "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
};

export function LiveBoardPreview() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    const rafId = requestAnimationFrame(() => {
      if (active) setNowMs(Date.now());
    });
    fetch("/api/notices?limit=6", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.notices) {
          setNotices(data.notices);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const hasLive = notices.length > 0;
  const activeSource = hasLive ? notices : DUMMY_NOTICES;
  const exams = activeSource.filter((n) => n.category === "EXAM_SCHEDULE").length;
  const clubs = activeSource.filter((n) => n.category === "CLUB_EVENT").length;
  const depts = hasLive
    ? Math.max(
        new Set(notices.map((n) => n.department?.code).filter(Boolean)).size,
        1
      )
    : DUMMY_DEPARTMENTS.length;

  const stats = [
    { label: "Active notices", value: activeSource.length },
    { label: "Departments", value: depts },
    { label: "Exam schedules", value: exams },
    { label: "Club events", value: clubs },
  ];

  const items = activeSource.slice(0, 3).map((n) => ({
    id: n.id,
    title: n.title,
    body: n.body,
    category: n.category,
    source: n.department?.code || n.club?.name || "Campus",
    isClub: !n.department && !!n.club,
    date: formatMonthDay(n.createdAt),
    expiry: getExpiryBadge(n.expiryDate, nowMs).label,
  }));

  return (
    <>
      {/* Live board preview window */}
      <div className="mx-auto mt-14 max-w-4xl">
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_24px_60px_-24px_oklch(0.2_0.04_275/0.18)] dark:shadow-[0_28px_72px_-20px_oklch(0.02_0.02_275/0.7)]">
          {/* Window chrome */}
          <div className="flex items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-border" />
              <span className="ml-2 truncate text-xs font-mono text-muted-foreground">
                campus-board / active-feed
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {loaded && hasLive ? "Live feed" : "Preview"}
            </span>
          </div>

          {/* Preview rows */}
          <div className="divide-y divide-border/70 text-left">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/notices?notice=${item.id}`}
                className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-accent/45 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${CATEGORY_BADGE[item.category]}`}
                    >
                      {CATEGORY_LABEL[item.category]}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-mono text-muted-foreground">
                      {item.isClub ? (
                        <Users className="h-3 w-3" />
                      ) : (
                        <Building2 className="h-3 w-3" />
                      )}
                      {item.source}
                    </span>
                  </div>
                  <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {item.title}
                  </p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {item.body}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Clock className="h-3 w-3" />
                    {item.expiry}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 font-mono tabular-nums">
                    <Calendar className="h-3 w-3" />
                    {item.date}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground/60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Metrics row */}
      <div className="mt-16 border-y border-border/80 bg-card/50">
        <div className="mx-auto grid max-w-5xl grid-cols-2 divide-x divide-y divide-border/60 sm:grid-cols-4 sm:divide-y-0">
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-8 text-center">
              <div className="font-mono text-3xl font-semibold tabular-nums tracking-tight text-foreground">
                {stat.value}
              </div>
              <div className="mt-1.5 text-xs font-medium text-muted-foreground">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

