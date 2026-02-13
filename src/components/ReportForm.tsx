import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, MapPin, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReportCategory, categoryLabels, categoryIcons } from "@/types/report";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    category: ReportCategory;
  }) => void;
}

export default function ReportForm({ open, onClose, onSubmit }: ReportFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ReportCategory | "">("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category) return;
    onSubmit({ title, description, category: category as ReportCategory });
    setTitle("");
    setDescription("");
    setCategory("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">📣 إبلاغ عن مشكل</DialogTitle>
          <DialogDescription className="text-right">
            صف المشكل الذي تواجهه وسنعمل على إيصاله للجهات المعنية
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">عنوان المشكل</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: حفرة كبيرة في شارع..."
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="category">نوع المشكل</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as ReportCategory)}>
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع المشكل" />
              </SelectTrigger>
              <SelectContent>
                {(Object.entries(categoryLabels) as [ReportCategory, string][]).map(
                  ([key, label]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <span>{categoryIcons[key]}</span>
                        <span>{label}</span>
                      </span>
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">وصف المشكل</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="صف المشكل بالتفصيل..."
              rows={3}
              required
            />
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground">
              انقر على الخريطة لتحديد موقع المشكل
            </span>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button type="submit" disabled={!title || !description || !category}>
              <Send className="h-4 w-4 ml-1" />
              إرسال البلاغ
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
