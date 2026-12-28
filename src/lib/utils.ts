import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Full document navigation used on auth boundary transitions (login/logout)
 * so Next.js clears the Client Router Cache and re-evaluates middleware cookies.
 */
export function hardNavigate(path: string) {
  const url = new URL(path, window.location.origin);
  window.location.replace(url.toString());
}
