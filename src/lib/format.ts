import type { FlagEnvironment } from "./types";

export function formatRelativeDays(isoDate: string, nowMs: number = Date.now()): string {
  const diffMs = Math.max(0, nowMs - new Date(isoDate).getTime());
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (days === 0) return "today";
  if (days === 1) return "1d ago";
  return `${days}d ago`;
}

export function slugifyFlagKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function environmentLabel(env: FlagEnvironment): string {
  switch (env) {
    case "production":
      return "Production";
    case "staging":
      return "Staging";
    case "development":
      return "Development";
  }
}
