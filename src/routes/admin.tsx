import { createFileRoute, Link } from "@tanstack/react-router";
import { useUser } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { AppLayout } from "@/components/AppLayout";
import { useReports, updateReportStatus, getCategoryStats } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { format } from "date-fns";
import { ShieldCheck, BarChart2, AlertCircle, Clock, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Panel — CivicEye" }] }),
  component: Admin,
});

const ADMIN_EMAILS = ["admin@civiceye.app", "dhruvesh@civiceye.app"];

const STATUSES = ["pending", "under_review", "in_progress", "resolved", "closed"];

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-xl border border-white/10 px-4 py-3 text-xs">
      <div className="font-semibold text-white mb-2">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value}
        </div>
      ))}
    </div>
  );
}

function Admin() {
  const { user, isSignedIn } = useUser();
  const { reports, loading } = useReports();
  const [chartData, setChartData] = useState<any[]>([]);
  const [loadingChart, setLoadingChart] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const isAdmin = ADMIN_EMAILS.includes(email) || email.endsWith("@civiceye.app");

  useEffect(() => {
    getCategoryStats()
      .then((data) => {
        setChartData(
          data.map((d) => ({
            ...d,
            category: categoryLabel(d.category),
          }))
        );
      })
      .finally(() => setLoadingChart(false));
  }, []);

  const handleStatusChange = async (reportId: string, newStatus: string) => {
    setUpdatingId(reportId);
    try {
      await updateReportStatus(reportId, newStatus);
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      categoryLabel(r.category).toLowerCase().includes(search.toLowerCase()) ||
      r.status.includes(search.toLowerCase())
  );

  const total = reports.length;
  const pending = reports.filter((r) => r.status === "pending").length;
  const inProgress = reports.filter((r) => ["in_progress", "under_review"].includes(r.status)).length;
  const resolved = reports.filter((r) => ["resolved", "closed"].includes(r.status)).length;

  if (!isSignedIn) {
    return (
      <AppLayout>
        <div className="flex min-h-[80vh] items-center justify-center">
          <p className="text-slate-400">Please sign in to access the admin panel.</p>
        </div>
      </AppLayout>
    );
  }

  if (!isAdmin) {
    return (
      <AppLayout>
        <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <ShieldCheck className="h-16 w-16 text-slate-700" />
          <h1 className="font-display text-3xl font-bold text-white">Authorities Only</h1>
          <p className="text-slate-500 max-w-sm text-sm">
            You don&apos;t have authority access. Contact the platform administrator.
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-6 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Control Center</h1>
            <p className="text-sm text-slate-500 mt-0.5">Triage and manage all reported civic issues.</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-8">
          {[
            { label: "Total Reports", value: total, Icon: BarChart2, color: "text-slate-300", bg: "border-white/8" },
            { label: "Pending", value: pending, Icon: Clock, color: "text-amber-400", bg: "border-amber-500/15" },
            { label: "In Progress", value: inProgress, Icon: AlertCircle, color: "text-blue-400", bg: "border-blue-500/15" },
            { label: "Resolved", value: resolved, Icon: CheckCircle2, color: "text-emerald-400", bg: "border-emerald-500/15" },
          ].map(({ label, value, Icon, color, bg }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`glass rounded-2xl border ${bg} p-5`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-600 uppercase tracking-wider">{label}</span>
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div className={`font-display text-3xl font-bold ${color}`}>{value}</div>
            </motion.div>
          ))}
        </div>

        {/* Analytics Chart */}
        <div className="glass rounded-2xl border border-white/8 p-6 mb-8">
          <h2 className="font-display text-lg font-bold text-white mb-6 flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-emerald-400" />
            Issues by Category
          </h2>
          {loadingChart ? (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading chart…
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-600 text-sm">
              No data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#64748b", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                <Legend
                  wrapperStyle={{ fontSize: 12, color: "#64748b", paddingTop: 12 }}
                />
                <Bar dataKey="pending" name="Pending" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Data Table */}
        <div className="glass rounded-2xl border border-white/8 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-white/5">
            <h2 className="font-display text-base font-bold text-white">All Reports</h2>
            <div className="flex items-center gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports…"
                className="rounded-xl glass border border-white/10 px-3 py-1.5 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-emerald-500/30 w-48"
              />
              <button
                onClick={() => window.location.reload()}
                className="text-slate-600 hover:text-slate-300 transition-colors"
                title="Refresh"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Table Header */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-2.5 border-b border-white/5 bg-white/2 text-[10px] uppercase tracking-wider text-slate-600">
            <div className="col-span-5">Report</div>
            <div className="col-span-2">Category</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-3">Status</div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" /> Loading reports…
            </div>
          ) : filteredReports.length === 0 ? (
            <div className="p-8 text-center text-slate-600 text-sm">No reports found.</div>
          ) : (
            filteredReports.map((r) => {
              const statusMeta = STATUS_META[r.status] ?? STATUS_META.pending;
              return (
                <div
                  key={r.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/2 transition-colors"
                >
                  <div className="md:col-span-5">
                    <Link
                      to="/reports/$id"
                      params={{ id: r.id }}
                      className="text-sm font-medium text-slate-200 hover:text-emerald-400 transition-colors line-clamp-1"
                    >
                      {r.title}
                    </Link>
                    <div className="text-xs text-slate-600 mt-0.5 line-clamp-1">{r.description.slice(0, 60)}</div>
                  </div>
                  <div className="md:col-span-2 text-sm">
                    {categoryEmoji(r.category)}{" "}
                    <span className="text-slate-500 text-xs">{categoryLabel(r.category)}</span>
                  </div>
                  <div className="md:col-span-2 text-xs text-slate-600">
                    {r.createdAt ? format(r.createdAt.toDate(), "MMM d, yyyy") : "—"}
                  </div>
                  <div className="md:col-span-3">
                    <div className="flex items-center gap-2">
                      <select
                        value={r.status}
                        onChange={(e) => handleStatusChange(r.id, e.target.value)}
                        disabled={updatingId === r.id}
                        className="flex-1 rounded-xl glass border border-white/10 px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/30 bg-transparent cursor-pointer"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} style={{ background: "#0f172a" }}>
                            {STATUS_META[s]?.label ?? s}
                          </option>
                        ))}
                      </select>
                      {updatingId === r.id && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-400 shrink-0" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="mt-4 text-xs text-slate-700">
          Tip: To grant admin access, add an email to the ADMIN_EMAILS array in{" "}
          <code className="text-slate-600">src/routes/admin.tsx</code>.
        </p>
      </div>
    </AppLayout>
  );
}
