import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import MoroccoMap from "@/components/MoroccoMap";
import Sidebar from "@/components/Sidebar";
import ReportForm from "@/components/ReportForm";
import ReportDetailDialog from "@/components/ReportDetailDialog";
import { mockReports } from "@/data/mock-reports";
import { Report, ReportCategory } from "@/types/report";
import { toast } from "@/components/ui/sonner";

const Index = () => {
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [clickedPosition, setClickedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  const handleVote = useCallback((id: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              votes: r.hasVoted ? r.votes - 1 : r.votes + 1,
              hasVoted: !r.hasVoted,
            }
          : r
      )
    );
  }, []);

  const handleNewReport = useCallback(
    (data: { title: string; description: string; category: ReportCategory; region?: string; province?: string; municipality?: string; imageUrls?: string[] }) => {
      const newReport: Report = {
        id: Date.now().toString(),
        title: data.title,
        description: data.description,
        category: data.category,
        imageUrls: data.imageUrls,
        status: "new",
        lat: clickedPosition?.lat || 33.5731,
        lng: clickedPosition?.lng || -7.5898,
        region: data.region || selectedRegion || "Casablanca-Settat",
        province: data.province,
        municipality: data.municipality,
        votes: 0,
        hasVoted: false,
        createdAt: new Date(),
        authorName: "مستخدم مجهول",
      };
      setReports((prev) => [newReport, ...prev]);
      setClickedPosition(null);
      toast.success("تم إرسال البلاغ بنجاح! 🎉");
    },
    [clickedPosition, selectedRegion]
  );

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setClickedPosition({ lat, lng });
  }, []);

  const handleReportClick = useCallback(
    (report: Report) => {
      setSelectedReport(report);
    },
    []
  );

  return (
    <div className="flex h-screen w-screen overflow-hidden">
      {/* Sidebar */}
      <motion.div
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="w-[380px] shrink-0 hidden md:block"
      >
        <Sidebar
          reports={reports}
          onVote={handleVote}
          onNewReport={() => setShowReportForm(true)}
          onReportClick={handleReportClick}
          selectedRegion={selectedRegion}
        />
      </motion.div>

      {/* Map */}
      <div className="flex-1 relative">
        <MoroccoMap
          reports={reports}
          selectedRegion={selectedRegion}
          onRegionSelect={setSelectedRegion}
          onMapClick={handleMapClick}
          onReportSelect={handleReportClick}
        />

        {/* Mobile FAB */}
        <div className="md:hidden fixed bottom-6 right-6 z-[1000]">
          <button
            onClick={() => setShowReportForm(true)}
            className="h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center text-2xl hover:scale-105 transition-transform"
          >
            +
          </button>
        </div>
      </div>

      {/* Report Form */}
      <ReportForm
        open={showReportForm}
        onClose={() => {
          setShowReportForm(false);
          setClickedPosition(null);
        }}
        onSubmit={handleNewReport}
        selectedRegion={selectedRegion}
      />

      {/* Report Detail */}
      <ReportDetailDialog
        report={selectedReport}
        open={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        onVote={handleVote}
      />
    </div>
  );
};

export default Index;
