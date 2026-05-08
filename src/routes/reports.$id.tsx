import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/firebase";
import { useUser } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  ThumbsUp,
  Clock,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { upvoteReport, updateReportStatus, calcPriority } from "@/hooks/use-firebase";
import type { Report } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/reports/$id")({
  head: () => ({ meta: [{ title: "Report — CivicEye" }] }),
  component: ReportDetail,
});

const STATUSES = ["pending", "under_review", "in_progress", "resolved", "closed"];
const ADMIN_EMAILS = ["admin@civiceye.app"];

function ReportDetail() {
  const { id } = Route.useParams();
  const { user } = useUser();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [upvoting, setUpvoting] = useState(false);

  const isAdmin = ADMIN_EMAILS.includes(user?.primaryEmailAddress?.emailAddress ?? "");

  const loadReport = async () => {
    setLoading(true);
    const snap = await getDoc(doc(db, "reports", id));
    if (snap.exists()) {
      setReport({ id: snap.id, ...snap.data() } as Report);
    }
    setLoading(false);
  };

  useEffect(() => { loadReport(); }, [id]);

  const handleUpvote = async () => {
    setUpvoting(true);
    try {
      await upvoteReport(id);
      await loadReport();
      toast.success("Upvoted! 👍");
    } catch {
      toast.error("Failed to upvote");
    } finally {
      setUpvoting(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      await updateReportStatus(id, status);
      await loadReport();
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (!report) {
    return (
      <AppLayout>
        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <div className="text-5xl">🔍</div>
          <h1 className="font-display text-2xl font-bold text-white">Report not found</h1>
          <Link to="/reports" className="text-sm text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" /> Back to feed
          </Link>
        </div>
      </AppLayout>
    );
  }

  const statusMeta = STATUS_META[report.status] ?? STATUS_META.pending;
  const priority = calcPriority(report);
  const isHighPriority = priority > 30 && report.status !== "resolved" && report.status !== "closed";

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <Link
          to="/reports"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-emerald-400 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" /> Back to feed
        </Link>

        <motion.article
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-white/8 overflow-hidden"
        >
          {/* Image */}
          {report.imageUrl && (
            <div className="relative">
              <img
                src={report.imageUrl}
                alt={report.title}
                className="w-full aspect-video object-cover"
              />
              {isHighPriority && (
                <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-red-500/90 backdrop-blur-sm px-3 py-1.5 text-xs font-bold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white pulse-glow" />
                  HIGH PRIORITY
                </div>
              )}
            </div>
          )}

          <div className="p-6 sm:p-8">
            {/* Category + Status */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="flex items-center gap-1.5 text-sm text-slate-500">
                <span className="text-xl">{categoryEmoji(report.category)}</span>
                {categoryLabel(report.category)}
              </span>
              <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.tone}`}>
                {statusMeta.label}
              </span>
              {!report.imageUrl && isHighPriority && (
                <span className="flex items-center gap-1.5 rounded-full bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 text-xs font-medium text-red-400">
                  <AlertTriangle className="h-3 w-3" /> High Priority
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl mb-2">
              {report.title}
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-600 mb-6">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {report.createdAt ? format(report.createdAt.toDate(), "PPp") : "—"}
              </span>
              <span>Priority Score: <span className="text-amber-400 font-mono">{priority.toFixed(1)}</span></span>
              {report.isAnonymous && <span className="text-slate-700">Anonymous</span>}
            </div>

            <p className="text-slate-300 leading-relaxed whitespace-pre-line mb-6">
              {report.description}
            </p>

            {/* Location */}
            {(report.location_text || report.latitude) && (
              <div className="rounded-xl glass border border-white/8 p-4 mb-6">
                <div className="flex items-center gap-2 text-sm font-medium text-white mb-2">
                  <MapPin className="h-4 w-4 text-emerald-400" /> Location
                </div>
                {report.location_text && (
                  <div className="text-sm text-slate-400">{report.location_text}</div>
                )}
                {report.latitude != null && report.longitude != null && (
                  <a
                    href={`https://www.google.com/maps?q=${report.latitude},${report.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-xs text-emerald-400 hover:text-emerald-300 hover:underline"
                  >
                    {report.latitude.toFixed(5)}, {report.longitude.toFixed(5)}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            {/* Admin Notes */}
            {report.adminNotes && (
              <div className="rounded-xl bg-blue-500/5 border border-blue-500/15 p-4 mb-6">
                <div className="text-sm font-semibold text-blue-400 mb-1">Authority Note</div>
                <div className="text-sm text-slate-300">{report.adminNotes}</div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-4 border-t border-white/5 pt-6">
              <button
                onClick={handleUpvote}
                disabled={upvoting}
                className="flex items-center gap-2 rounded-xl glass border border-white/10 px-5 py-2.5 text-sm font-medium text-slate-300 hover:border-emerald-500/30 hover:text-emerald-400 transition-all disabled:opacity-50"
              >
                <ThumbsUp className="h-4 w-4" />
                Upvote <span className="text-emerald-400 font-mono ml-1">({report.upvotes})</span>
              </button>

              {isAdmin && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-600">Update status:</span>
                  <select
                    value={report.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="rounded-xl glass border border-white/10 px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/30 bg-transparent"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s} style={{ background: "#0f172a" }}>
                        {STATUS_META[s]?.label ?? s}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        </motion.article>
      </div>
    </AppLayout>
  );
}
