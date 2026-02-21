import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Report, ReportCategory } from "@/types/report";
import { useAuth } from "./useAuth";
import { toast } from "@/components/ui/sonner";

export function useReports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchReports = useCallback(async () => {
    setLoading(true);
    const { data: reportsData, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching reports:", error);
      setLoading(false);
      return;
    }

    // Fetch vote counts
    const { data: voteCounts } = await supabase
      .from("report_vote_counts")
      .select("*");

    // Fetch user's votes if logged in
    let userVotes: string[] = [];
    if (user) {
      const { data: votes } = await supabase
        .from("report_votes")
        .select("report_id")
        .eq("user_id", user.id);
      userVotes = votes?.map((v) => v.report_id) || [];
    }

    const mapped: Report[] = (reportsData || []).map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category as ReportCategory,
      status: r.status as Report["status"],
      lat: r.lat,
      lng: r.lng,
      region: r.region,
      province: r.province || undefined,
      municipality: r.municipality || undefined,
      imageUrls: r.image_urls || undefined,
      votes: voteCounts?.find((v) => v.report_id === r.id)?.vote_count || 0,
      hasVoted: userVotes.includes(r.id),
      createdAt: new Date(r.created_at),
      authorName: r.author_name,
    }));

    setReports(mapped);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleVote = useCallback(
    async (id: string) => {
      if (!user) {
        toast.error("يجب تسجيل الدخول للتصويت");
        return;
      }

      const report = reports.find((r) => r.id === id);
      if (!report) return;

      if (report.hasVoted) {
        await supabase
          .from("report_votes")
          .delete()
          .eq("report_id", id)
          .eq("user_id", user.id);
      } else {
        await supabase
          .from("report_votes")
          .insert({ report_id: id, user_id: user.id });
      }

      setReports((prev) =>
        prev.map((r) =>
          r.id === id
            ? { ...r, votes: r.hasVoted ? r.votes - 1 : r.votes + 1, hasVoted: !r.hasVoted }
            : r
        )
      );
    },
    [user, reports]
  );

  const createReport = useCallback(
    async (data: {
      title: string;
      description: string;
      category: ReportCategory;
      region?: string;
      province?: string;
      municipality?: string;
      imageUrls?: string[];
      lat: number;
      lng: number;
    }) => {
      if (!user) {
        toast.error("يجب تسجيل الدخول لإنشاء بلاغ");
        return;
      }

      const { data: newReport, error } = await supabase
        .from("reports")
        .insert({
          title: data.title,
          description: data.description,
          category: data.category,
          region: data.region || "غير محدد",
          province: data.province || null,
          municipality: data.municipality || null,
          image_urls: data.imageUrls || null,
          lat: data.lat,
          lng: data.lng,
          user_id: user.id,
          author_name: user.user_metadata?.full_name || "مستخدم",
        })
        .select()
        .single();

      if (error) {
        toast.error("فشل إنشاء البلاغ");
        console.error(error);
        return;
      }

      if (newReport) {
        const mapped: Report = {
          id: newReport.id,
          title: newReport.title,
          description: newReport.description,
          category: newReport.category as ReportCategory,
          status: newReport.status as Report["status"],
          lat: newReport.lat,
          lng: newReport.lng,
          region: newReport.region,
          province: newReport.province || undefined,
          municipality: newReport.municipality || undefined,
          imageUrls: newReport.image_urls || undefined,
          votes: 0,
          hasVoted: false,
          createdAt: new Date(newReport.created_at),
          authorName: newReport.author_name,
        };
        setReports((prev) => [mapped, ...prev]);
        toast.success("تم إرسال البلاغ بنجاح! 🎉");
      }
    },
    [user]
  );

  return { reports, loading, handleVote, createReport, refetch: fetchReports };
}
