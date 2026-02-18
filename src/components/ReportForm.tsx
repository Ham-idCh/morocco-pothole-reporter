import { useState, useRef, useEffect } from "react";
import { Camera, MapPin, Send, X, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReportCategory, categoryLabels, categoryIcons } from "@/types/report";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { getRegions, getProvinces, getMunicipalities } from "@/data/morocco-admin";

interface ReportFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    description: string;
    category: ReportCategory;
    region?: string;
    province?: string;
    municipality?: string;
    imageUrls?: string[];
  }) => void;
  selectedRegion?: string | null;
}

export default function ReportForm({ open, onClose, onSubmit, selectedRegion }: ReportFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ReportCategory | "">("");
  const [region, setRegion] = useState("");
  const [province, setProvince] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const regions = getRegions();
  const provinces = region ? getProvinces(region) : [];
  const municipalities = region && province ? getMunicipalities(region, province) : [];

  // Sync with map-selected region
  useEffect(() => {
    if (selectedRegion && regions.includes(selectedRegion)) {
      setRegion(selectedRegion);
      setProvince("");
      setMunicipality("");
    }
  }, [selectedRegion, open]);

  const handleRegionChange = (val: string) => {
    setRegion(val);
    setProvince("");
    setMunicipality("");
  };

  const handleProvinceChange = (val: string) => {
    setProvince(val);
    setMunicipality("");
  };

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (images.length >= 5) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImages((prev) => (prev.length < 5 ? [...prev, ev.target?.result as string] : prev));
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category) return;
    onSubmit({
      title,
      description,
      category: category as ReportCategory,
      region: region || undefined,
      province: province || undefined,
      municipality: municipality || undefined,
      imageUrls: images.length > 0 ? images : undefined,
    });
    setTitle("");
    setDescription("");
    setCategory("");
    setRegion("");
    setProvince("");
    setMunicipality("");
    setImages([]);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto" dir="rtl">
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

          {/* Administrative Location */}
          <div className="space-y-3 p-3 rounded-lg bg-muted/30 border border-border">
            <Label className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="h-4 w-4" />
              الموقع الإداري
            </Label>
            
            <div className="space-y-2">
              <Label htmlFor="region" className="text-xs text-muted-foreground">الجهة</Label>
              <Select value={region} onValueChange={handleRegionChange}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر الجهة" />
                </SelectTrigger>
                <SelectContent>
                  {regions.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {provinces.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="province" className="text-xs text-muted-foreground">العمالة / الإقليم</Label>
                <Select value={province} onValueChange={handleProvinceChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر العمالة" />
                  </SelectTrigger>
                  <SelectContent>
                    {provinces.map((p) => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {municipalities.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="municipality" className="text-xs text-muted-foreground">الجماعة / المقاطعة</Label>
                <Select value={municipality} onValueChange={setMunicipality}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الجماعة" />
                  </SelectTrigger>
                  <SelectContent>
                    {municipalities.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">وصف المشكل</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="صف المشكل بالتفصيل (مثل: زنقة X، شارع Y...)"
              rows={3}
              required
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <Label>صور المشكل (اختياري - حتى 5 صور)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageAdd}
            />
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {images.map((img, i) => (
                  <div key={i} className="relative group rounded-lg overflow-hidden border border-border aspect-square">
                    <img src={img} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute top-1 left-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {images.length < 5 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4" />
                إضافة صور
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border">
            <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground">
              انقر على الخريطة لتحديد الموقع الدقيق على الخريطة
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
