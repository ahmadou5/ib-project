"use client";

import { useState } from "react";
import { Link } from "@/app/components/ui/link";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { ThemeToggle } from "@/app/components/ui/theme-toggle";
import { hardNavigate } from "@/src/lib/utils";
import {
  Mail,
  Lock,
  User,
  Building2,
  Users,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  BookOpen,
} from "lucide-react";

const ROLE_OPTIONS = [
  {
    value: "VIEWER",
    label: "Student / Viewer",
    desc: "Read & filter notices",
    icon: BookOpen,
  },
  {
    value: "DEPARTMENT_PUBLISHER",
    label: "Dept Publisher",
    desc: "Post timetables & exams",
    icon: Building2,
  },
  {
    value: "CLUB_OFFICER",
    label: "Club Officer",
    desc: "Publish club events",
    icon: Users,
  },
] as const;

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("VIEWER");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          name,
          email,
          password,
          role,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Registration failed");
      }
      hardNavigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground no-underline hover:no-underline transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to overview
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-2">
        <div className="w-full max-w-[460px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">
              Create your campus account
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Join Northwest University Kano&apos;s notice hub in seconds.
            </p>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Account details</CardTitle>
              <CardDescription>
                Choose how you&apos;ll use the notice board.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Full name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Amina Ibrahim"
                      className="pl-10"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="name@nwukano.edu.ng"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      className="pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Role selector cards */}
                <div className="space-y-2 pt-1">
                  <Label>Account role</Label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {ROLE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = role === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setRole(opt.value)}
                          className={`pressable flex flex-col items-start rounded-xl border p-3 text-left cursor-pointer ${
                            selected
                              ? "border-primary bg-primary/8 text-foreground ring-1 ring-primary/30"
                              : "border-border bg-background text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                          }`}
                        >
                          <Icon
                            className={`h-4 w-4 ${
                              selected ? "text-primary" : "text-muted-foreground"
                            }`}
                          />
                          <span className="mt-2 text-xs font-semibold text-foreground">
                            {opt.label}
                          </span>
                          <span className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                            {opt.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {role !== "VIEWER" && (
                  <p className="rounded-xl border border-border/70 bg-secondary/60 px-3.5 py-2.5 text-xs text-muted-foreground">
                    Department and club assignments can be linked by an
                    administrator after registration.
                  </p>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Creating account…
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="justify-center border-t border-border/70 pt-5">
              <p className="text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/login" className="font-medium">
                  Sign in
                </Link>
              </p>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
