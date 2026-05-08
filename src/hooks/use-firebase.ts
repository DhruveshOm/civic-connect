import { useEffect, useState, useCallback } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  increment,
  serverTimestamp,
  where,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/firebase";
import { useUser } from "@clerk/clerk-react";

export interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  status: "pending" | "under_review" | "in_progress" | "resolved" | "closed";
  latitude: number | null;
  longitude: number | null;
  location_text: string;
  imageUrl: string | null;
  upvotes: number;
  userId: string;
  userEmail: string;
  isAnonymous: boolean;
  createdAt: Timestamp | null;
  adminNotes: string;
}

/* ─── Priority score formula ─── */
export function calcPriority(r: Report): number {
  const hours = r.createdAt
    ? (Date.now() - r.createdAt.toMillis()) / 3600000
    : 0;
  return (r.upvotes ?? 0) * 0.4 + hours * 0.6;
}

/* ─── Realtime reports feed ─── */
export function useReports(categoryFilter = "all") {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let q = query(
      collection(db, "reports"),
      orderBy("createdAt", "desc")
    );
    if (categoryFilter !== "all") {
      q = query(
        collection(db, "reports"),
        where("category", "==", categoryFilter),
        orderBy("createdAt", "desc")
      );
    }
    const unsub = onSnapshot(q, (snap) => {
      setReports(
        snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report))
      );
      setLoading(false);
    });
    return unsub;
  }, [categoryFilter]);

  return { reports, loading };
}

/* ─── My reports ─── */
export function useMyReports() {
  const { user } = useUser();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "reports"),
      where("userId", "==", user.id),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setReports(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report)));
      setLoading(false);
    });
    return unsub;
  }, [user]);

  return { reports, loading };
}

/* ─── Upload image → Firebase Storage ─── */
export async function uploadImage(file: File, userId: string): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `reports/${userId}/${Date.now()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/* ─── Submit report ─── */
export async function submitReport(data: {
  title: string;
  description: string;
  category: string;
  latitude: number | null;
  longitude: number | null;
  location_text: string;
  imageUrl: string | null;
  userId: string;
  userEmail: string;
  isAnonymous: boolean;
}) {
  return addDoc(collection(db, "reports"), {
    ...data,
    status: "pending",
    upvotes: 0,
    adminNotes: "",
    createdAt: serverTimestamp(),
  });
}

/* ─── Upvote ─── */
export async function upvoteReport(reportId: string) {
  await updateDoc(doc(db, "reports", reportId), {
    upvotes: increment(1),
  });
}

/* ─── Update status ─── */
export async function updateReportStatus(reportId: string, status: string, adminNotes = "") {
  await updateDoc(doc(db, "reports", reportId), {
    status,
    adminNotes,
    updatedAt: serverTimestamp(),
  });
}

/* ─── Category stats for recharts ─── */
export async function getCategoryStats() {
  const snap = await getDocs(collection(db, "reports"));
  const counts: Record<string, { pending: number; resolved: number }> = {};
  snap.docs.forEach((d) => {
    const r = d.data() as Report;
    if (!counts[r.category]) counts[r.category] = { pending: 0, resolved: 0 };
    if (r.status === "resolved" || r.status === "closed") {
      counts[r.category].resolved++;
    } else {
      counts[r.category].pending++;
    }
  });
  return Object.entries(counts).map(([cat, v]) => ({ category: cat, ...v }));
}
