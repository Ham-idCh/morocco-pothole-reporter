export type ReportCategory = 
  | "pothole"
  | "lighting"
  | "drainage"
  | "sidewalk"
  | "signage"
  | "garbage"
  | "other";

export type ReportStatus = "new" | "in_review" | "in_progress" | "fixed";

export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  status: ReportStatus;
  lat: number;
  lng: number;
  region: string;
  province?: string;
  municipality?: string;
  imageUrls?: string[];
  votes: number;
  hasVoted: boolean;
  createdAt: Date;
  authorName: string;
}

export const categoryLabels: Record<ReportCategory, string> = {
  pothole: "حفرة",
  lighting: "إنارة",
  drainage: "صرف صحي",
  sidewalk: "رصيف",
  signage: "لوحات إشارية",
  garbage: "نفايات",
  other: "أخرى",
};

export const categoryIcons: Record<ReportCategory, string> = {
  pothole: "🕳️",
  lighting: "💡",
  drainage: "🚰",
  sidewalk: "🚶",
  signage: "🪧",
  garbage: "🗑️",
  other: "📌",
};

export const statusLabels: Record<ReportStatus, string> = {
  new: "جديد",
  in_review: "قيد المراجعة",
  in_progress: "قيد الإصلاح",
  fixed: "تم الإصلاح",
};

export const statusColors: Record<ReportStatus, string> = {
  new: "bg-destructive/10 text-destructive",
  in_review: "bg-amber-500/10 text-amber-600",
  in_progress: "bg-blue-500/10 text-blue-600",
  fixed: "bg-emerald-500/10 text-emerald-600",
};
