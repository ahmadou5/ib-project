"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { Link } from "@/app/components/ui/link";
import { CATEGORY_LABEL, type NoticeCategory } from "@/src/types";
import { DUMMY_CLUBS, DUMMY_DEPARTMENTS } from "@/src/lib/dummy-data";
import { formatMonthDay } from "@/src/lib/date";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Building2,
  Users,
  AlertCircle,
  CheckCircle2,
  FileText,
  Sparkles,
  Send,
} from "lucide-react";

interface Dept {
  id: number;
  name: string;
  code: string;
}
interface Club {
  id: number;
  name: string;
  description: string | null;
}

const CATEGORY_META: Array<{
  value: NoticeCategory;
  label: string;
  icon: typeof Calendar;
  badge: string;
}> = [
  {
    value: "TIMETABLE",
    label: "Timetable",
    icon: Calendar,
    badge: "bg-primary/12 text-primary border-primary/20",
  },
  {
    value: "EXAM_SCHEDULE",
    label: "Exam Schedule",
    icon: FileText,
    badge:
      "bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25",
  },
  {
    value: "CLUB_EVENT",
    label: "Club Event",
    icon: Sparkles,
    badge:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
  },
];

function toLocalDateTimeValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default function NoticeCreatePage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<NoticeCategory>("TIMETABLE");
  const [startDate, setStartDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [clubId, setClubId] = useState("");
  const [departments, setDepartments] = useState<Dept[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const rafId = requestAnimationFrame(() => {
      if (!active) return;
      const now = new Date();
      now.setMinutes(0, 0, 0);
      const inTwoWeeks = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      setStartDate((prev) => prev || toLocalDateTimeValue(now));
      setExpiryDate((prev) => prev || toLocalDateTimeValue(inTwoWeeks));
    });
    Promise.all([
      fetch("/api/departments", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
      fetch("/api/clubs", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([dData, cData]) => {
      if (!active) return;
      setDepartments(dData?.departments || DUMMY_DEPARTMENTS);
      setClubs(cData?.clubs || DUMMY_CLUBS);
    });

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const startIso = new Date(startDate).toISOString();
    const expiryIso = new Date(expiryDate).toISOString();
    if (new Date(expiryIso) <= new Date(startIso)) {
      setError("Expiry date must be later than the start date.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/notices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          category,
          startDate: startIso,
          expiryDate: expiryIso,
          departmentId: departmentId ? Number(departmentId) : undefined,
          clubId: clubId ? Number(clubId) : undefined,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to publish notice");
      }
      setSuccess("Notice published. Redirecting to the board…");
      router.push("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to publish notice");
    } finally {
      setLoading(false);
    }
  };

  const selectedDept = departments.find((d) => String(d.id) === departmentId);
  const selectedClub = clubs.find((c) => String(c.id) === clubId);
  const activeCatMeta =
    CATEGORY_META.find((c) => c.value === category) || CATEGORY_META[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Translucent header */}
      <header className="surface-glass sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground no-underline hover:no-underline transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Notices</span>
            </Link>
            <span className="text-border">/</span>
            <span className="truncate text-sm font-semibold text-foreground">
              Publish notice
            </span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
            Publish a notice
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Announcements go live immediately and archive automatically once
            their expiry date passes.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
          {/* Form */}
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Notice details</CardTitle>
              <CardDescription>
                Keep titles concise so students can scan them quickly on mobile.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Category cards */}
                <div className="space-y-2">
                  <Label>Category</Label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {CATEGORY_META.map((opt) => {
                      const Icon = opt.icon;
                      const selected = category === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCategory(opt.value)}
                          className={`pressable flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium cursor-pointer ${
                            selected
                              ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary/30"
                              : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              selected ? "text-primary" : "text-muted-foreground"
                            }`}
                          />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="title">Title</Label>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {title.length}/200
                    </span>
                  </div>
                  <Input
                    id="title"
                    placeholder="e.g. Second Semester Timetable Released"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={200}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="body">Body</Label>
                  <textarea
                    id="body"
                    rows={5}
                    placeholder="Include venues, times, affected levels, and any required documents…"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                    className="flex w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/80 transition-[border-color,box-shadow] duration-150 hover:border-foreground/25 focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="startDate" className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      Effective from
                    </Label>
                    <Input
                      id="startDate"
                      type="datetime-local"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate" className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                      Expires on
                    </Label>
                    <Input
                      id="expiryDate"
                      type="datetime-local"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="departmentId" className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                      Department (optional)
                    </Label>
                    <Select
                      id="departmentId"
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                    >
                      <option value="">All departments</option>
                      {departments.map((d) => (
                        <option key={d.id} value={String(d.id)}>
                          {d.name} ({d.code})
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="clubId" className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-muted-foreground" />
                      Student club (optional)
                    </Label>
                    <Select
                      id="clubId"
                      value={clubId}
                      onChange={(e) => setClubId(e.target.value)}
                    >
                      <option value="">None</option>
                      {clubs.map((c) => (
                        <option key={c.id} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-border/70 pt-5">
                  <Button variant="outline" type="button" asChild>
                    <Link href="/dashboard">Cancel</Link>
                  </Button>
                  <Button type="submit" disabled={loading}>
                    <Send className="h-4 w-4" />
                    {loading ? "Publishing…" : "Publish notice"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Live preview */}
          <div className="space-y-3 lg:col-span-2 lg:sticky lg:top-24">
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground px-1">
              Live board preview
            </div>
            <div className="rounded-2xl border border-border/80 bg-card p-5 shadow-xs space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${activeCatMeta.badge}`}
                  >
                    {CATEGORY_LABEL[category]}
                  </span>
                  {selectedDept && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      <Building2 className="h-3 w-3" />
                      {selectedDept.code}
                    </span>
                  )}
                  {selectedClub && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/50 px-2 py-0.5 text-[11px] text-muted-foreground">
                      <Users className="h-3 w-3" />
                      {selectedClub.name}
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  Active
                </span>
              </div>

              <h2 className="text-base font-semibold leading-snug text-foreground">
                {title.trim() || "Your notice title will appear here"}
              </h2>

              <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap line-clamp-5">
                {body.trim() ||
                  "As you type the announcement body, you'll see exactly how students read it on the notice board."}
              </p>

              <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
                <span>You · Publisher</span>
                <span className="font-mono tabular-nums">
                  {expiryDate
                    ? `Until ${formatMonthDay(new Date(expiryDate).toISOString())}`
                    : "Expiry not set"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
