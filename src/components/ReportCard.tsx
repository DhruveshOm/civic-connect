import { Link } from "@tanstack/react-router";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { MapPin, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Report {
  id: string;
  title: string;
  category: string;
  status: string;
  location_text: string | null;
  image_url: string | null;
  created_at: string;
}

export function ReportCard({ r }: { r: Report }) {
  const status = STATUS_META[r.status] ?? STATUS_META.pending;
  return (
    <Link
      to="/reports/$id"
      params={{ id: r.id }}
      className="group block overflow-hidden rounded-xl border border-border bg-card shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {r.image_url ? (
          <img src={r.image_url} alt={r.title} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-5xl">{categoryEmoji(r.category)}</div>
        )}
        <span className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-xs font-medium backdrop-blur-md ${status.tone}`}>
          {status.label}
        </span>
      </div>
      <div className="p-4">
        <div className="text-xs uppercase tracking-wider text-muted-foreground">
          {categoryEmoji(r.category)} {categoryLabel(r.category)}
        </div>
        <h3 className="mt-1 line-clamp-1 font-display text-lg font-semibold">{r.title}</h3>
        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</span>
          {r.location_text && (
            <span className="inline-flex items-center gap-1 truncate"><MapPin className="h-3 w-3" />{r.location_text}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
