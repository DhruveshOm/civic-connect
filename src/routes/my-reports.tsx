import { createFileRoute, Link } from "@tanstack/react-router";
import { useUser } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import { PlusCircle, Clock, CheckCircle2, AlertCircle, ChevronRight } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { useMyReports, calcPriority } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { format } from "date-fns";

export const Route = createFileRoute("/my-reports")({
  head: () => ({ meta: [{ title: "My Reports — CivicEye" }] }),
  component: MyReports,
});

const STATUS_STEPS = ["pending", "under_review", "in_progress", "resolved", "closed"];

function StatusTimeline({ status }: { status: string }) {
  const currentIdx = STATUS_STEPS.indexOf(status);
  const labels: Record<string, string> = {
    pending: "Submitted",
    under_review: "Under Review",
    in_progress: "In Progress",
    resolved: "Resolved",
    closed: "Closed",
  };

  return (
    <div className="flex items-center gap-1 mt-3 overflow-x-auto pb-1">
      {STATUS_STEPS.map((s, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        return (
          <div key={s} className="flex items-center gap-1 shrink-0">
            <div
              className={`flex items-center justify-center rounded-full text-[9px] font-bold transition-all ${
                done
                  ? "h-5 w-5 bg-emerald-500 text-slate-900"
                  : "h-4 w-4 bg-white/5 border border-white/10 text-slate-600"
              } ${active ? "ring-2 ring-emerald-500/30 ring-offset-1 ring-offset-transparent" : ""}`}
            >
              {done ? "✓" : i + 1}
            </div>
            <span className={`text-[9px] ${done ? "text-emerald-400" : "text-slate-700"} ${active ? "font-semibold" : ""}`}>
              {labels[s]}
            </span>
            {i < STATUS_STEPS.length - 1 && (
              <div className={`h-px w-4 ${done && i < currentIdx ? "bg-emerald-500/50" : "bg-white/5"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function MyReports() {
  const { isSignedIn } = useUser();
  const { reports, loading } = useMyReports();

  const pending = reports.filter((r) => r.status === "pending").length;
  const resolved = reports.filter((r) => r.status === "resolved" || r.status === "closed").length;
  const inProgress = reports.filter((r) => r.status === "in_progress" || r.status === "under_review").length;

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

  return (
    <AppLayout>
      <div className="px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">My Reports</h1>
            <p className="text-sm text-slate-500 mt-1">Track the status of your submissions.</p>
          </div>
          <Link
            to="/report/new"
            className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald"
          >
            <PlusCircle className="h-4 w-4" /> New Report
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: "Pending", value: pending, Icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/15" },
            { label: "In Progress", value: inProgress, Icon: AlertCircle, color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/15" },
            { label: "Resolved", value: resolved, Icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/15" },
          ].map(({ label, value, Icon, color, bg }) => (
            <div key={label} className={`glass rounded-2xl border ${bg} p-4 text-center`}>
              <Icon className={`h-5 w-5 ${color} mx-auto mb-2`} />
              <div className={`font-display text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-600 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-500 text-sm">Loading your reports…</div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 glass p-14 text-center">
            <div className="text-5xl mb-4">📋</div>
            <h3 className="font-display text-xl text-white mb-2">No reports yet</h3>
            <p className="text-slate-500 text-sm mb-6">You haven&apos;t submitted any reports yet.</p>
            <Link
              to="/report/new"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all"
            >
              Submit Your First Report
            </Link>
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
            {reports.map((r) => {
              const statusMeta = STATUS_META[r.status] ?? STATUS_META.pending;
              return (
                <motion.div
                  key={r.id}
                  variants={item}
                  className="glass rounded-2xl border border-white/8 p-5 hover:border-emerald-500/15 transition-all group"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="text-xl shrink-0 mt-0.5">{categoryEmoji(r.category)}</div>
                      <div className="flex-1 min-w-0">
                        <Link
                          to="/reports/$id"
                          params={{ id: r.id }}
                          className="font-display text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors block truncate"
                        >
                          {r.title}
                        </Link>
                        <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{r.description}</p>
                        <StatusTimeline status={r.status} />
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${statusMeta.tone}`}>
                        {statusMeta.label}
                      </span>
                      <span className="text-xs text-slate-600">
                        {r.createdAt ? format(r.createdAt.toDate(), "MMM d, yyyy") : "—"}
                      </span>
                      <Link
                        to="/reports/$id"
                        params={{ id: r.id }}
                        className="text-xs text-emerald-600 hover:text-emerald-400 flex items-center gap-1"
                      >
                        View <ChevronRight className="h-3 w-3" />
                      </Link>
                    </div>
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
