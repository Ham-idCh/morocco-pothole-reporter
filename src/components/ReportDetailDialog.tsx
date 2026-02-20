import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThumbsUp, MapPin, Clock, User, Image as ImageIcon } from "lucide-react";
import { Report, categoryLabels, categoryIcons, statusLabels, statusColors } from "@/types/report";
import { useState } from "react";

interface ReportDetailDialogProps {
  report: Report | null;
  open: boolean;
  onClose: () => void;
  onVote?: (id: string) => void;
}

export default function ReportDetailDialog({ report, open, onClose, onVote }: ReportDetailDialogProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!report) return null;

  const timeAgo = getTimeAgo(report.createdAt);

  return (
    <>
      <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <span className="text-xl">{categoryIcons[report.category]}</span>
              <span>{report.title}</span>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Status & Category */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline">{categoryLabels[report.category]}</Badge>
              <Badge className={`border-0 ${statusColors[report.status]}`}>
                {statusLabels[report.status]}
              </Badge>
            </div>

            {/* Description */}
            <p className="text-sm text-foreground leading-relaxed">{report.description}</p>

            {/* Images */}
            {report.imageUrls && report.imageUrls.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <ImageIcon className="h-3.5 w-3.5" />
                  الصور ({report.imageUrls.length})
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {report.imageUrls.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(url)}
                      className="relative rounded-lg overflow-hidden border border-border aspect-square hover:opacity-80 transition-opacity"
                    >
                      <img src={url} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Info */}
            <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-foreground">{report.region}</span>
                {report.province && <span className="text-muted-foreground">← {report.province}</span>}
                {report.municipality && <span className="text-muted-foreground">← {report.municipality}</span>}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-foreground">{report.authorName}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground">{timeAgo}</span>
              </div>
            </div>

            {/* Vote */}
            {onVote && (
              <Button
                variant={report.hasVoted ? "default" : "outline"}
                className="w-full gap-2"
                onClick={() => onVote(report.id)}
              >
                <ThumbsUp className="h-4 w-4" />
                <span>{report.hasVoted ? "إلغاء التصويت" : "تأييد هذا البلاغ"}</span>
                <Badge variant="secondary" className="mr-auto">{report.votes}</Badge>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Full Image Viewer */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="sm:max-w-2xl p-2">
          {selectedImage && (
            <img src={selectedImage} alt="صورة مكبرة" className="w-full h-auto rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </>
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
