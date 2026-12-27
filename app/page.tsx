import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { LiveBoardPreview } from "@/app/components/live-board-preview";
import {
  Clock,
  Building2,
  ShieldCheck,
  Monitor,
  ArrowRight,
  Calendar,
  FileText,
  Sparkles,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Translucent Floating Nav (Apple Design §12) */}
      <header className="surface-glass sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-foreground sm:text-base whitespace-nowrap">
              <span className="sm:hidden">Campus Board</span>
              <span className="hidden sm:inline">Campus Notice Board</span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
              <Link href="/notices">Notices</Link>
            </Button>
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-16 pb-4 sm:pt-24">
          <div className="campus-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_70%_55%_at_50%_20%,black,transparent)]" />

          <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6">
            <div className="mx-auto max-w-3xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/90 px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Northwest University Kano · Official Notice Hub</span>
              </div>

              <h1 className="text-balance text-4xl font-semibold text-foreground sm:text-5xl lg:text-6xl">
                Campus notices,{" "}
                <span className="text-primary">in one considered place</span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Departmental timetables, examination schedules, and student club
                events—published directly by verified staff and officers, always
                current on any screen.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  <Link href="/notices">
                    Browse active notices
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto"
                  asChild
                >
                  <a href="#how-it-works">How it works</a>
                </Button>
              </div>
            </div>

            <LiveBoardPreview />
          </div>
        </section>

        {/* Features */}
        <section id="how-it-works" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-mono uppercase tracking-widest text-primary">
                Built for campus clarity
              </p>
              <h2 className="mt-2 text-balance text-2xl font-semibold text-foreground sm:text-3xl">
                Everything students and staff need on one board
              </h2>
              <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                No torn paper, no buried group-chat announcements. Verified
                updates organized by department and category.
              </p>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              <Card className="card-interactive">
                <CardHeader className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <CardTitle>Always current</CardTitle>
                  <CardDescription>
                    Every notice carries a start and expiry window. Outdated
                    schedules archive automatically so the board stays clean.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="card-interactive">
                <CardHeader className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <CardTitle>Verified publishing</CardTitle>
                  <CardDescription>
                    Role-based access lets administrators, department publishers,
                    and club officers manage only their designated notices.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="card-interactive">
                <CardHeader className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Monitor className="h-5 w-5" />
                  </div>
                  <CardTitle>Fast on any device</CardTitle>
                  <CardDescription>
                    Filter by department or category in milliseconds from a
                    phone, tablet, or desktop browser—no app install required.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            {/* Category strip */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Calendar,
                  title: "Departmental Timetables",
                  desc: "Lecture hours, lab venues, and level-specific revisions.",
                },
                {
                  icon: FileText,
                  title: "Examination Schedules",
                  desc: "Confirmed dates, halls, and invigilation instructions.",
                },
                {
                  icon: Sparkles,
                  title: "Student Club Events",
                  desc: "Workshops, hackathons, seminars, and society meetings.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-border/60 bg-secondary/45 px-5 py-4"
                >
                  <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <div className="text-sm font-medium text-foreground">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA — Solid Indigo Circle in light mode, elevated dark indigo surface in dark mode */}
        <section className="pb-20 sm:pb-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground shadow-[0_24px_60px_-20px_oklch(0.45_0.16_270/0.35)] dark:bg-card dark:text-foreground dark:border dark:border-primary/35 dark:shadow-[0_24px_64px_-20px_oklch(0.69_0.15_270/0.2)] sm:px-12 sm:py-16">
              <h2 className="text-balance text-2xl font-semibold tracking-tight sm:text-3xl">
                Ready to check or publish campus notices?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-primary-foreground/85 dark:text-muted-foreground sm:text-base">
                Sign in with your university email to access the live board,
                filter your department, or post an official update in minutes.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="w-full bg-background text-foreground hover:bg-background/90 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90 sm:w-auto"
                  asChild
                >
                  <Link href="/login">
                    Sign in to dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/12 hover:text-primary-foreground dark:border-border dark:bg-secondary/50 dark:text-foreground dark:hover:bg-accent sm:w-auto"
                  asChild
                >
                  <Link href="/notices">Browse as guest</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-card/40 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-primary" />
            <span>Campus Notice Board · Northwest University Kano</span>
          </div>
          <nav className="flex items-center gap-5">
            <Link
              href="/notices"
              className="hover:text-foreground transition-colors"
            >
              Notices
            </Link>
            <Link
              href="/login"
              className="hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="hover:text-foreground transition-colors"
            >
              Create account
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
