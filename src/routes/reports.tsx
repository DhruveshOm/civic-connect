import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { PlusCircle, ThumbsUp, MapPin, Clock, Filter } from "lucide-react";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useReports, calcPriority, upvoteReport } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META, CATEGORIES } from "@/lib/categories";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Community Feed — CivicEye" }] }),
  component: Feed,
});

function Feed() {
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"latest" | "priority">("latest");
  const { reports, loading } = useReports(filter);

  const sorted = [...reports].sort((a, b) => {
    if (sortBy === "priority") return calcPriority(b) - calcPriority(a);
    return (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0);
  });

  const handleUpvote = async (id: string) => {
    try {
      await upvoteReport(id);
      toast.success("Upvoted!");
    } catch {
      toast.error("Failed to upvote");
    }
  };

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <AppLayout>
      <div className="px-6 py-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Community Feed</h1>
            <p className="text-sm text-slate-500 mt-1">Live issues reported across the city.</p>
          </div>
          <Link
            to="/report/new"
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald"
          >
            <PlusCircle className="h-4 w-4" /> New Report
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[{ value: "all", label: "All", emoji: "🌆" }, ...CATEGORIES].map((c) => (
            <button
              key={c.value}
              onClick={() => setFilter(c.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                filter === c.value
                  ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                  : "glass border-white/8 text-slate-500 hover:text-slate-300"
              }`}
            >
              <span className="mr-1">{c.emoji}</span>{c.label}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 mb-6">
          <Filter className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-xs text-slate-600">Sort:</span>
          {(["latest", "priority"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={`text-xs px-2.5 py-1 rounded-lg transition-all ${
                sortBy === s ? "bg-emerald-500/15 text-emerald-400" : "text-slate-600 hover:text-slate-400"
              }`}
            >
              {s === "latest" ? "Latest" : "Priority Score"}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-500 text-sm">Loading…</div>
        ) : sorted.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 glass p-14 text-center">
            <div className="text-5xl mb-4">📍</div>
            <h3 className="font-display text-xl text-white mb-2">No reports yet</h3>
            <p className="text-slate-500 text-sm mb-6">Be the first to report an issue in your area.</p>
            <Link
              to="/report/new"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all"
            >
              Submit a Report
            </Link>
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {sorted.map((r) => {
              const statusMeta = STATUS_META[r.status] ?? STATUS_META.pending;
              const score = calcPriority(r);
              const isHighPriority = score > 30;

              return (
                <motion.div
                  key={r.id}
                  variants={item}
                  className={`glass rounded-2xl border overflow-hidden hover:-translate-y-1 transition-all group ${
                    isHighPriority ? "border-red-500/20 hover:glow-red" : "border-white/8 hover:border-emerald-500/20"
                  }`}
                >
                  {r.imageUrl && (
                    <img src={r.imageUrl} alt={r.title} className="w-full h-36 object-cover" />
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{categoryEmoji(r.category)}</span>
                        <span className="text-xs text-slate-600">{categoryLabel(r.category)}</span>
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusMeta.tone}`}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <Link to="/reports/$id" params={{ id: r.id }}>
                      <h3 className="font-display text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors line-clamp-2 mb-1">
                        {r.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-4">{r.description}</p>

                    <div className="flex items-center justify-between border-t border-white/5 pt-3">
                      <div className="flex items-center gap-3 text-xs text-slate-600">
                        {r.latitude && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-emerald-600" />
                            Geo-tagged
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {r.createdAt ? format(r.createdAt.toDate(), "MMM d") : "—"}
                        </span>
                      </div>
                      <button
                        onClick={() => handleUpvote(r.id)}
                        className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-400 transition-colors"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>{r.upvotes}</span>
                      </button>
                    </div>

                    {isHighPriority && (
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-red-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500 pulse-glow" />
                        High Priority · Score {score.toFixed(0)}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
