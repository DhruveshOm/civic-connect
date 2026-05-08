import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { AppLayout } from "@/components/AppLayout";
import { useReports, calcPriority } from "@/hooks/use-firebase";
import { categoryEmoji, categoryLabel, STATUS_META } from "@/lib/categories";
import { format } from "date-fns";
import { ThumbsUp, ExternalLink } from "lucide-react";
import { upvoteReport } from "@/hooks/use-firebase";
import { toast } from "sonner";

export const Route = createFileRoute("/map")({
  head: () => ({ meta: [{ title: "Live Map — CivicEye" }] }),
  component: MapPage,
});

const CATEGORY_COLORS: Record<string, string> = {
  pothole: "#ef4444",
  garbage: "#f59e0b",
  water_leakage: "#3b82f6",
  streetlight: "#a855f7",
  drainage: "#06b6d4",
  other: "#6b7280",
};

function createMarkerIcon(color: string, isHighPriority: boolean, L: typeof import("leaflet")) {
  const size = isHighPriority ? 28 : 22;
  const glowColor = isHighPriority ? color : "transparent";
  const svgStr = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size * 1.3}" viewBox="0 0 24 31">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <circle cx="12" cy="12" r="10" fill="${color}" filter="${isHighPriority ? "url(#glow)" : "none"}" opacity="${isHighPriority ? 1 : 0.9}"/>
      <circle cx="12" cy="12" r="5" fill="white" opacity="0.9"/>
      <path d="M12 22 L8 26 L16 26 Z" fill="${color}" opacity="0.8"/>
    </svg>
  `;
  return L.divIcon({
    html: `<div style="filter: drop-shadow(0 0 ${isHighPriority ? 8 : 3}px ${glowColor})">${svgStr}</div>`,
    iconSize: [size, size * 1.3],
    iconAnchor: [size / 2, size * 1.3],
    popupAnchor: [0, -size * 1.2],
    className: "",
  });
}

function MapPage() {
  const { reports, loading } = useReports();
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Dynamically import Leaflet (SSR safe)
    import("leaflet").then((L) => {
      const Lmod = L.default || L;

      const map = Lmod.map(mapContainerRef.current!, {
        center: [20.5937, 78.9629], // India center
        zoom: 5,
        zoomControl: false,
        attributionControl: false,
      });

      Lmod.control.zoom({ position: "bottomright" }).addTo(map);
      Lmod.control.attribution({ position: "bottomleft", prefix: false }).addTo(map);

      // Dark tile layer
      Lmod.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { attribution: "© OpenStreetMap contributors, © CARTO", subdomains: "abcd", maxZoom: 19 }
      ).addTo(map);

      mapRef.current = { map, L: Lmod, markers: [] };
    });

    return () => {
      if (mapRef.current?.map) {
        mapRef.current.map.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers when reports change
  useEffect(() => {
    if (!mapRef.current) return;
    const { map, L, markers } = mapRef.current;

    // Clear old markers
    markers.forEach((m: any) => m.remove());
    mapRef.current.markers = [];

    const sortedByPriority = [...reports].sort((a, b) => calcPriority(b) - calcPriority(a));
    const topPriorityIds = new Set(
      sortedByPriority
        .filter((r) => r.status !== "resolved" && r.status !== "closed")
        .slice(0, 5)
        .map((r) => r.id)
    );

    reports.forEach((r) => {
      if (!r.latitude || !r.longitude) return;
      const color = CATEGORY_COLORS[r.category] ?? "#6b7280";
      const isHighPriority = topPriorityIds.has(r.id);
      const icon = createMarkerIcon(color, isHighPriority, L);
      const statusMeta = STATUS_META[r.status] ?? STATUS_META.pending;
      const score = calcPriority(r);

      const popup = L.popup({ maxWidth: 280 }).setContent(`
        <div style="font-family:Inter,sans-serif;padding:4px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span style="font-size:18px">${categoryEmoji(r.category)}</span>
            <span style="font-size:11px;color:#64748b;text-transform:uppercase;letter-spacing:0.05em">${categoryLabel(r.category)}</span>
            ${isHighPriority ? '<span style="background:rgba(239,68,68,0.15);color:#ef4444;border:1px solid rgba(239,68,68,0.3);padding:2px 8px;border-radius:99px;font-size:10px;font-weight:600">🔴 HIGH PRIORITY</span>' : ""}
          </div>
          <div style="font-size:14px;font-weight:600;color:#e2e8f0;line-height:1.3;margin-bottom:4px">${r.title}</div>
          <div style="font-size:12px;color:#64748b;line-height:1.4;margin-bottom:10px">${r.description.slice(0, 100)}${r.description.length > 100 ? "…" : ""}</div>
          <div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid rgba(148,163,184,0.1);padding-top:8px">
            <span style="background:${statusMeta.tone.includes("warning") ? "rgba(245,158,11,0.15)" : statusMeta.tone.includes("success") ? "rgba(16,185,129,0.15)" : "rgba(96,165,250,0.15)"};color:${statusMeta.tone.includes("warning") ? "#f59e0b" : statusMeta.tone.includes("success") ? "#10b981" : "#60a5fa"};padding:2px 8px;border-radius:99px;font-size:10px;font-weight:600">
              ${statusMeta.label}
            </span>
            <span style="font-size:11px;color:#64748b">
              👍 ${r.upvotes} · Score: ${score.toFixed(0)}
            </span>
          </div>
          ${r.createdAt ? `<div style="font-size:10px;color:#475569;margin-top:6px">${format(r.createdAt.toDate(), "MMM d, yyyy · h:mm a")}</div>` : ""}
        </div>
      `);

      const marker = L.marker([r.latitude, r.longitude], { icon }).bindPopup(popup);
      marker.addTo(map);
      mapRef.current.markers.push(marker);
    });
  }, [reports]);

  const geoReports = reports.filter((r) => r.latitude && r.longitude);
  const pending = reports.filter((r) => r.status === "pending").length;
  const resolved = reports.filter((r) => r.status === "resolved" || r.status === "closed").length;

  return (
    <AppLayout>
      <div className="flex flex-col h-[calc(100vh-56px)] lg:h-screen">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/5 glass-dark flex items-center justify-between flex-shrink-0">
          <div>
            <h1 className="font-display text-xl font-bold text-white">Live City Map</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {loading ? "Loading…" : `${geoReports.length} geo-tagged reports · ${pending} pending · ${resolved} resolved`}
            </p>
          </div>
          {/* Legend */}
          <div className="hidden sm:flex items-center gap-3 flex-wrap">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <div key={cat} className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full flex-shrink-0" style={{ background: color }} />
                <span className="text-[11px] text-slate-500 capitalize">{cat.replace("_", " ")}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-full bg-red-500 pulse-glow flex-shrink-0" />
              <span className="text-[11px] text-red-400">High Priority</span>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          <div ref={mapContainerRef} className="absolute inset-0" style={{ zIndex: 1 }} />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-900/50">
              <div className="text-slate-400 text-sm">Loading map data…</div>
            </div>
          )}
          {!loading && geoReports.length === 0 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 glass rounded-xl border border-white/10 px-6 py-3 text-sm text-slate-400 text-center">
              No geo-tagged reports yet. Submit a report with location to see it here!
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
