"use client";

import Link from "next/link";
import { Button } from "@/app/components/ui/button";
import { AlertCircle, Home, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-border/80 bg-card p-8 text-center max-w-md w-full shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/12 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="text-sm text-muted-foreground">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        <div className="flex flex-col gap-2.5 w-full pt-2">
          <Button onClick={() => reset()} className="w-full">
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
          <Button variant="outline" className="w-full" asChild>
            <Link href="/">
              <Home className="h-4 w-4" />
              Return home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
