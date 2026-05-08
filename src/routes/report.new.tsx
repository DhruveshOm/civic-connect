import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useUser, SignInButton } from "@clerk/clerk-react";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Camera,
  Loader2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { submitReport, uploadImage } from "@/hooks/use-firebase";
import { CATEGORIES } from "@/lib/categories";
import { toast } from "sonner";

export const Route = createFileRoute("/report/new")({
  head: () => ({ meta: [{ title: "Report Issue — CivicEye" }] }),
  component: NewReport,
});

const STEPS = ["Category", "Details", "Location & Photo", "Review"];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 mb-8">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition-all ${
              i < current
                ? "bg-emerald-500 text-slate-900"
                : i === current
                ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-400"
                : "bg-white/5 text-slate-600"
            }`}
          >
            {i < current ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
          </div>
          <span
            className={`text-xs font-medium hidden sm:block ${
              i === current ? "text-emerald-400" : i < current ? "text-slate-400" : "text-slate-600"
            }`}
          >
            {label}
          </span>
          {i < STEPS.length - 1 && (
            <div
              className={`h-px w-8 sm:w-12 ${i < current ? "bg-emerald-500" : "bg-white/10"}`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function NewReport() {
  const { user, isSignedIn } = useUser();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [category, setCategory] = useState("pothole");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [locationText, setLocationText] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isSignedIn) {
    return (
      <AppLayout>
        <div className="flex min-h-[80vh] items-center justify-center px-6">
          <div className="text-center max-w-md">
            <div className="text-6xl mb-6">🔒</div>
            <h1 className="font-display text-2xl font-bold text-white mb-3">Sign in required</h1>
            <p className="text-slate-400 mb-6 text-sm">Please sign in to submit a report.</p>
            <SignInButton mode="modal">
              <button className="rounded-2xl bg-emerald-500 px-8 py-3 text-sm font-bold text-slate-900 hover:bg-emerald-400 transition-all glow-emerald">
                Sign In
              </button>
            </SignInButton>
          </div>
        </div>
      </AppLayout>
    );
  }

  const captureLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
        toast.success("📍 Location captured!");
      },
      (err) => {
        setLocating(false);
        toast.error(err.message);
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) {
      toast.error("Image must be under 10 MB");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const canProceed = () => {
    if (step === 0) return !!category;
    if (step === 1) return title.trim().length >= 4 && description.trim().length >= 10;
    return true;
  };

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      let imageUrl: string | null = null;
      if (file) {
        imageUrl = await uploadImage(file, user.id);
      }
      await submitReport({
        title,
        description,
        category,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        location_text: locationText,
        imageUrl,
        userId: user.id,
        userEmail: isAnonymous ? "anonymous" : (user.primaryEmailAddress?.emailAddress ?? ""),
        isAnonymous,
      });
      toast.success("Report submitted! 🎉");
      navigate({ to: "/my-reports" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to submit report");
    } finally {
      setSubmitting(false);
    }
  };

  const slides = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-bold text-white">Report an Issue</h1>
          <p className="text-sm text-slate-500 mt-1">Help keep your city safe and clean.</p>
        </div>

        <div className="glass rounded-2xl border border-white/8 p-6 sm:p-8">
          <StepIndicator current={step} />

          <AnimatePresence mode="wait">
            {/* Step 0: Category */}
            {step === 0 && (
              <motion.div key="step0" {...slides}>
                <h2 className="font-display text-lg font-bold text-white mb-4">
                  What type of issue is it?
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setCategory(c.value)}
                      className={`rounded-xl border p-4 text-center transition-all ${
                        category === c.value
                          ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 glow-emerald"
                          : "glass border-white/8 text-slate-400 hover:border-white/20"
                      }`}
                    >
                      <div className="text-3xl mb-2">{c.emoji}</div>
                      <div className="text-xs font-medium">{c.label}</div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 1: Details */}
            {step === 1 && (
              <motion.div key="step1" {...slides} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-white mb-4">
                  Describe the issue
                </h2>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">
                    Title <span className="text-red-400">*</span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Large pothole near MG Road junction"
                    maxLength={120}
                    className="w-full rounded-xl glass border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500/40 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                  <div className="text-xs text-slate-600 mt-1 text-right">{title.length}/120</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">
                    Description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the issue, its severity, and any safety concerns…"
                    rows={4}
                    maxLength={1000}
                    className="w-full rounded-xl glass border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500/40 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all resize-none"
                  />
                  <div className="text-xs text-slate-600 mt-1 text-right">{description.length}/1000</div>
                </div>

                {/* Anonymous toggle */}
                <button
                  onClick={() => setIsAnonymous(!isAnonymous)}
                  className={`flex items-center gap-3 w-full rounded-xl border px-4 py-3 text-sm transition-all ${
                    isAnonymous
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                      : "glass border-white/8 text-slate-400 hover:border-white/20"
                  }`}
                >
                  {isAnonymous ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>{isAnonymous ? "Anonymous mode — identity hidden" : "Reporting as yourself"}</span>
                </button>
              </motion.div>
            )}

            {/* Step 2: Location & Photo */}
            {step === 2 && (
              <motion.div key="step2" {...slides} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-white mb-4">
                  Add location & photo
                </h2>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">
                    Address / Landmark <span className="text-slate-600">(optional)</span>
                  </label>
                  <input
                    value={locationText}
                    onChange={(e) => setLocationText(e.target.value)}
                    placeholder="e.g. Sector 17, near bus stop"
                    maxLength={200}
                    className="w-full rounded-xl glass border border-white/10 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-emerald-500/40 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                  />
                </div>

                <button
                  onClick={captureLocation}
                  disabled={locating}
                  className={`w-full flex items-center justify-center gap-2.5 rounded-xl border px-4 py-3.5 text-sm font-medium transition-all ${
                    coords
                      ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                      : "glass border-white/10 text-slate-400 hover:border-white/20"
                  }`}
                >
                  {locating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <MapPin className="h-4 w-4" />
                  )}
                  {coords
                    ? `📍 ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                    : locating
                    ? "Getting location…"
                    : "Capture GPS Location"}
                </button>

                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={onFile}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2.5 rounded-xl glass border border-dashed border-white/15 px-4 py-3.5 text-sm text-slate-400 hover:border-emerald-500/30 hover:text-emerald-400 transition-all"
                  >
                    <Camera className="h-4 w-4" />
                    {file ? file.name.slice(0, 30) : "Upload Photo / Take Picture"}
                  </button>
                  {preview && (
                    <div className="relative mt-3">
                      <img
                        src={preview}
                        alt="Preview"
                        className="w-full max-h-60 rounded-xl object-cover ring-1 ring-white/10"
                      />
                      <button
                        onClick={() => { setFile(null); setPreview(null); }}
                        className="absolute top-2 right-2 glass rounded-full p-1.5 text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <motion.div key="step3" {...slides} className="space-y-4">
                <h2 className="font-display text-lg font-bold text-white mb-4">
                  Review & Submit
                </h2>
                <div className="glass rounded-xl border border-white/8 divide-y divide-white/5">
                  {[
                    { label: "Category", value: CATEGORIES.find((c) => c.value === category)?.label ?? category },
                    { label: "Title", value: title },
                    { label: "Description", value: description },
                    { label: "Location", value: coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : locationText || "Not specified" },
                    { label: "Photo", value: file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)` : "None" },
                    { label: "Anonymous", value: isAnonymous ? "Yes" : "No" },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex gap-4 px-4 py-3">
                      <span className="text-xs text-slate-500 w-24 shrink-0 pt-0.5">{label}</span>
                      <span className="text-sm text-slate-200 flex-1 break-words">{value}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="flex items-center gap-2 rounded-xl glass border border-white/10 px-4 py-2.5 text-sm text-slate-400 hover:text-white disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 disabled:opacity-40 transition-all glow-emerald"
              >
                Continue <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-400 disabled:opacity-40 transition-all glow-emerald"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Submit Report
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
