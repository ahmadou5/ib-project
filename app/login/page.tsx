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
import { DUMMY_PASSWORD } from "@/src/lib/dummy-data";
import { hardNavigate } from "@/src/lib/utils";
import {
  Mail,
  Lock,
  Building2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@nwukano.edu.ng" },
  { label: "Dept Publisher", email: "hod.csc@nwukano.edu.ng" },
  { label: "Club Officer", email: "president.techhub@nwukano.edu.ng" },
  { label: "Student", email: "student1@nwukano.edu.ng" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Invalid email or password");
      }
      hardNavigate("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Wayfinding bar */}
      <header className="flex items-center justify-between px-4 py-4 sm:px-8">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground no-underline hover:no-underline transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Overview
          </Link>
          <span className="h-3.5 w-px bg-border" />
          <Link
            href="/notices"
            className="text-sm font-medium text-muted-foreground hover:text-foreground no-underline hover:no-underline transition-colors"
          >
            Browse notices
          </Link>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-4">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-semibold text-foreground">
              Sign in to Campus Notice Board
            </h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Northwest University Kano · Staff & Student Portal
            </p>
          </div>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Your credentials</CardTitle>
              <CardDescription>
                Use your university email address to continue.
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
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="pl-10 pr-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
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

                <Button
                  type="submit"
                  size="lg"
                  className="mt-2 w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Signing in…
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </CardContent>

            <CardFooter className="justify-center border-t border-border/70 pt-5">
              <p className="text-sm text-muted-foreground">
                New to the board?{" "}
                <Link href="/register" className="font-medium">
                  Create an account
                </Link>
              </p>
            </CardFooter>
          </Card>

          {/* Demo test accounts */}
          <div className="mt-5 rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Demo test accounts
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                pass: {DUMMY_PASSWORD}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword(DUMMY_PASSWORD);
                    setError("");
                  }}
                  className="pressable rounded-xl border border-border/70 bg-background/80 px-3 py-2 text-left hover:border-primary/40 hover:bg-accent/50 cursor-pointer"
                >
                  <div className="text-xs font-medium text-foreground">
                    {acc.label}
                  </div>
                  <div className="truncate font-mono text-[10px] text-muted-foreground">
                    {acc.email}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
