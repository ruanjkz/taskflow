import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDeadline(deadline: string | null): {
  label: string;
  urgency: "none" | "soon" | "critical" | "overdue";
} {
  if (!deadline) return { label: "", urgency: "none" };
  const target = new Date(deadline);
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (days < 0) return { label: `${Math.abs(days)}d atrás`, urgency: "overdue" };
  if (days === 0) return { label: "hoje", urgency: "critical" };
  if (days === 1) return { label: "amanhã", urgency: "critical" };
  if (days <= 3) return { label: `${days}d`, urgency: "soon" };
  return { label: `${days}d`, urgency: "none" };
}

export function generateId(): string {
  return crypto.randomUUID();
}
