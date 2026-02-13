import { motion } from "framer-motion";
import { ThumbsUp, MapPin, Clock } from "lucide-react";
import { Report, categoryLabels, categoryIcons, statusLabels, statusColors } from "@/types/report";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ReportCardProps {
  report: Report;
  onVote: (id: string) => void;
  onClick?: (report: Report) => void;
}

export default function ReportCard({ report, onVote, onClick }: ReportCardProps) {
  const timeAgo = getTimeAgo(report.createdAt);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card
        className="cursor-pointer hover:shadow-md transition-shadow border-border"
        onClick={() => onClick?.(report)}
      >
        <CardContent className="p-4" dir="rtl">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-lg">{categoryIcons[report.category]}</span>
                <h3 className="font-semibold text-sm text-foreground truncate">
                  {report.title}
                </h3>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                {report.description}
              </p>
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  {categoryLabels[report.category]}
                </Badge>
                <Badge className={`text-[10px] px-1.5 py-0 border-0 ${statusColors[report.status]}`}>
                  {statusLabels[report.status]}
                </Badge>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {report.region}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {timeAgo}
                </span>
              </div>
            </div>
            <Button
              variant={report.hasVoted ? "default" : "outline"}
              size="sm"
              className="flex flex-col items-center gap-0.5 h-auto py-2 px-3 min-w-[52px] shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                onVote(report.id);
              }}
            >
              <ThumbsUp className={`h-4 w-4 ${report.hasVoted ? "" : "text-muted-foreground"}`} />
              <span className="text-xs font-bold">{report.votes}</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "اليوم";
  if (days === 1) return "أمس";
  if (days < 7) return `منذ ${days} أيام`;
  if (days < 30) return `منذ ${Math.floor(days / 7)} أسابيع`;
  return `منذ ${Math.floor(days / 30)} أشهر`;
}
