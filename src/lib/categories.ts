export const CATEGORIES = [
  { value: "pothole", label: "Pothole", emoji: "🕳️", color: "#ef4444" },
  { value: "garbage", label: "Garbage Dump", emoji: "🗑️", color: "#f59e0b" },
  { value: "water_leakage", label: "Water Leakage", emoji: "💧", color: "#3b82f6" },
  { value: "streetlight", label: "Streetlight", emoji: "💡", color: "#a855f7" },
  { value: "drainage", label: "Drainage", emoji: "🌊", color: "#06b6d4" },
  { value: "other", label: "Other", emoji: "📌", color: "#6b7280" },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];

export const STATUS_META: Record<string, { label: string; tone: string }> = {
  pending: { label: "Pending", tone: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  under_review: { label: "Under Review", tone: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  in_progress: { label: "In Progress", tone: "bg-sky-500/10 text-sky-400 border-sky-500/20" },
  resolved: { label: "Resolved", tone: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  closed: { label: "Closed", tone: "bg-slate-700/50 text-slate-500 border-slate-600/20" },
  rejected: { label: "Rejected", tone: "bg-red-500/10 text-red-400 border-red-500/20" },
};

export function categoryLabel(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.label ?? v;
}
export function categoryEmoji(v: string) {
  return CATEGORIES.find((c) => c.value === v)?.emoji ?? "📌";
}
export function categoryColor(v: string) {
  return (CATEGORIES as any[]).find((c) => c.value === v)?.color ?? "#6b7280";
}
