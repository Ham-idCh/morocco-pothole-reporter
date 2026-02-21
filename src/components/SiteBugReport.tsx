import { useState } from "react";
import { Bug, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "@/components/ui/sonner";

export default function SiteBugReport() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    setSubmitting(true);
    const { error } = await supabase.from("site_bugs").insert({
      title,
      description,
      page_url: window.location.href,
      user_id: user?.id || null,
    } as any);

    setSubmitting(false);

    if (error) {
      toast.error("فشل إرسال التبليغ");
      console.error(error);
    } else {
      toast.success("شكراً! تم إرسال تبليغك بنجاح 🐛");
      setTitle("");
      setDescription("");
      setOpen(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-[1000] h-12 w-12 rounded-full bg-destructive text-destructive-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        title="الإبلاغ عن خطأ في الموقع"
      >
        <Bug className="h-5 w-5" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <Bug className="h-5 w-5 text-destructive" />
              الإبلاغ عن خطأ في الموقع
            </DialogTitle>
            <DialogDescription className="text-right">
              ساعدنا في تحسين الموقع بالإبلاغ عن أي مشكل تقني تواجهه
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>عنوان الخطأ</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: زر لا يعمل..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label>وصف الخطأ</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="صف الخطأ بالتفصيل: ماذا فعلت؟ ماذا كنت تتوقع؟ ماذا حدث؟"
                rows={4}
                required
              />
            </div>
            <p className="text-xs text-muted-foreground">
              📍 الصفحة الحالية: {window.location.pathname}
            </p>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                إلغاء
              </Button>
              <Button type="submit" disabled={submitting || !title || !description} className="gap-1">
                <Send className="h-4 w-4" />
                {submitting ? "جاري الإرسال..." : "إرسال"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
