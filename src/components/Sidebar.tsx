import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Search, Filter, ChevronDown, BarChart3, MapPin, LogIn, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Report, ReportCategory, categoryLabels } from "@/types/report";
import ReportCard from "./ReportCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SidebarProps {
  reports: Report[];
  onVote: (id: string) => void;
  onNewReport: () => void;
  onReportClick: (report: Report) => void;
  selectedRegion: string | null;
}

export default function Sidebar({
  reports,
  onVote,
  onNewReport,
  onReportClick,
  selectedRegion,
}: SidebarProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const filteredReports = useMemo(() => {
    return reports
      .filter((r) => {
        if (selectedRegion && r.region !== selectedRegion) return false;
        if (categoryFilter !== "all" && r.category !== categoryFilter) return false;
        if (search && !r.title.includes(search) && !r.description.includes(search)) return false;
        return true;
      })
      .sort((a, b) => b.votes - a.votes);
  }, [reports, selectedRegion, categoryFilter, search]);

  const totalVotes = filteredReports.reduce((s, r) => s + r.votes, 0);

  return (
    <div className="flex flex-col h-full bg-card border-l border-border" dir="rtl">
      {/* Header */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <MapPin className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground leading-tight">بلّغ</h1>
              <p className="text-[10px] text-muted-foreground">صوتك يصنع الفرق</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {user ? (
              <>
                {isAdmin && (
                  <Button size="sm" variant="outline" onClick={() => navigate("/dashboard")} className="gap-1">
                    <LayoutDashboard className="h-4 w-4" />
                  </Button>
                )}
                <Button size="sm" onClick={onNewReport} className="gap-1">
                  <Plus className="h-4 w-4" />
                  بلاغ
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => navigate("/auth")} className="gap-1">
                <LogIn className="h-4 w-4" />
                دخول
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-muted/50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-foreground">{filteredReports.length}</p>
            <p className="text-[10px] text-muted-foreground">بلاغ</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-foreground">{totalVotes}</p>
            <p className="text-[10px] text-muted-foreground">تصويت</p>
          </div>
          <div className="bg-muted/50 rounded-lg p-2 text-center">
            <p className="text-lg font-bold text-secondary">
              {filteredReports.filter((r) => r.status === "fixed").length}
            </p>
            <p className="text-[10px] text-muted-foreground">تم إصلاحه</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن بلاغ..."
              className="pr-8 text-sm h-9"
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[120px] h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              {(Object.entries(categoryLabels) as [ReportCategory, string][]).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Reports List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredReports.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <MapPin className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">لا توجد بلاغات</p>
            <p className="text-xs">كن أول من يبلغ عن مشكل</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onVote={onVote}
              onClick={onReportClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
