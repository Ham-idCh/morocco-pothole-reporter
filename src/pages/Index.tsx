import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import MoroccoMap from "@/components/MoroccoMap";
import Sidebar from "@/components/Sidebar";
import ReportForm from "@/components/ReportForm";
import ReportDetailDialog from "@/components/ReportDetailDialog";
import SiteBugReport from "@/components/SiteBugReport";
import { useReports } from "@/hooks/useReports";
import { Report, ReportCategory } from "@/types/report";

const Index = () => {
  const { reports, handleVote, createReport } = useReports();
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [showReportForm, setShowReportForm] = useState(false);
  const [clickedPosition, setClickedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);

  const handleNewReport = useCallback(
    (data: { title: string; description: string; category: ReportCategory; region?: string; province?: string; municipality?: string; imageUrls?: string[] }) => {
      createReport({
        ...data,
        lat: clickedPosition?.lat || 33.5731,
        lng: clickedPosition?.lng || -7.5898,
      });
      setClickedPosition(null);
      setShowReportForm(false);
    },
    [clickedPosition, createReport]
  );

  const handleMapClick = useCallback((lat: number, lng: number) => {
    setClickedPosition({ lat, lng });
  }, []);

  const handleReportClick = useCallback((report: Report) => {
    setSelectedReport(report);
  }, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden">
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

      <div className="flex-1 relative">
        <MoroccoMap
          reports={reports}
          selectedRegion={selectedRegion}
          onRegionSelect={setSelectedRegion}
          onMapClick={handleMapClick}
          onReportSelect={handleReportClick}
          showHeatmap={showHeatmap}
        />

        {/* Heatmap Toggle */}
        <button
          onClick={() => setShowHeatmap((v) => !v)}
          className={`absolute top-4 left-4 z-[1000] px-3 py-2 rounded-lg shadow-md border text-sm font-medium transition-colors ${
            showHeatmap
              ? "bg-destructive text-destructive-foreground border-destructive"
              : "bg-card/90 backdrop-blur-sm text-foreground border-border hover:bg-accent"
          }`}
        >
          🔥 {showHeatmap ? "إخفاء" : "خريطة حرارية"}
        </button>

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

      <ReportForm
        open={showReportForm}
        onClose={() => {
          setShowReportForm(false);
          setClickedPosition(null);
        }}
        onSubmit={handleNewReport}
        selectedRegion={selectedRegion}
      />

      <ReportDetailDialog
        report={selectedReport}
        open={!!selectedReport}
        onClose={() => setSelectedReport(null)}
        onVote={handleVote}
      />

      <SiteBugReport />
    </div>
  );
};

export default Index;
