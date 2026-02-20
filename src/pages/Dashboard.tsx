import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BarChart3, Users, FileText, MapPin, LogOut, Search, ChevronRight,
  Trash2, Eye, TrendingUp, AlertTriangle, CheckCircle, Clock, Edit2, Save, X
} from "lucide-react";
import { categoryLabels, categoryIcons, statusLabels, statusColors } from "@/types/report";
import { getRegions, getProvinces, getMunicipalities } from "@/data/morocco-admin";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

type DbReport = {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  lat: number;
  lng: number;
  region: string;
  province: string | null;
  municipality: string | null;
  image_urls: string[] | null;
  author_name: string;
  created_at: string;
  updated_at: string;
  user_id: string | null;
};

type DbProfile = {
  id: string;
  user_id: string;
  full_name: string | null;
  created_at: string;
};

type DbUserRole = {
  id: string;
  user_id: string;
  role: "admin" | "moderator" | "user";
};

const COLORS = ["hsl(150, 55%, 28%)", "hsl(0, 72%, 45%)", "hsl(45, 80%, 50%)", "hsl(200, 60%, 45%)", "hsl(280, 50%, 50%)", "hsl(30, 70%, 50%)", "hsl(170, 50%, 40%)"];

export default function Dashboard() {
  const { user, isAdmin, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<DbReport[]>([]);
  const [profiles, setProfiles] = useState<DbProfile[]>([]);
  const [userRoles, setUserRoles] = useState<DbUserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("reports");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    } else if (!authLoading && !isAdmin) {
      navigate("/");
      toast.error("ليس لديك صلاحية الوصول للوحة التحكم");
    }
  }, [user, isAdmin, authLoading]);

  useEffect(() => {
    if (isAdmin) fetchData();
  }, [isAdmin]);

  const fetchData = async () => {
    setLoading(true);
    const [reportsRes, profilesRes, rolesRes] = await Promise.all([
      supabase.from("reports").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id, user_id, full_name, created_at"),
      supabase.from("user_roles").select("*"),
    ]);
    if (reportsRes.data) setReports(reportsRes.data);
    if (profilesRes.data) setProfiles(profilesRes.data);
    if (rolesRes.data) setUserRoles(rolesRes.data as DbUserRole[]);
    setLoading(false);
  };

  const updateReportStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("reports").update({ status }).eq("id", id);
    if (error) {
      toast.error("فشل تحديث الحالة");
    } else {
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      toast.success("تم تحديث الحالة");
    }
  };

  const deleteReport = async (id: string) => {
    const { error } = await supabase.from("reports").delete().eq("id", id);
    if (error) {
      toast.error("فشل حذف البلاغ");
    } else {
      setReports((prev) => prev.filter((r) => r.id !== id));
      toast.success("تم حذف البلاغ");
    }
  };

  const updateUserRole = async (userId: string, newRole: "admin" | "moderator" | "user") => {
    const { error } = await supabase
      .from("user_roles")
      .update({ role: newRole })
      .eq("user_id", userId);
    if (error) {
      toast.error("فشل تحديث الدور");
    } else {
      setUserRoles((prev) => prev.map((r) => (r.user_id === userId ? { ...r, role: newRole } : r)));
      toast.success("تم تحديث الدور");
    }
  };

  // Location editing state
  const [editingReport, setEditingReport] = useState<DbReport | null>(null);
  const [editRegion, setEditRegion] = useState("");
  const [editProvince, setEditProvince] = useState("");
  const [editMunicipality, setEditMunicipality] = useState("");

  const editRegions = getRegions();
  const editProvinces = editRegion ? getProvinces(editRegion) : [];
  const editMunicipalities = editRegion && editProvince ? getMunicipalities(editRegion, editProvince) : [];

  const openLocationEditor = (report: DbReport) => {
    setEditingReport(report);
    setEditRegion(report.region || "");
    setEditProvince(report.province || "");
    setEditMunicipality(report.municipality || "");
  };

  const saveLocation = async () => {
    if (!editingReport) return;
    const { error } = await supabase
      .from("reports")
      .update({ region: editRegion, province: editProvince || null, municipality: editMunicipality || null })
      .eq("id", editingReport.id);
    if (error) {
      toast.error("فشل تحديث الموقع الإداري");
    } else {
      setReports((prev) =>
        prev.map((r) =>
          r.id === editingReport.id
            ? { ...r, region: editRegion, province: editProvince || null, municipality: editMunicipality || null }
            : r
        )
      );
      toast.success("تم تحديث الموقع الإداري");
      setEditingReport(null);
    }
  };

  // Report detail view
  const [viewingReport, setViewingReport] = useState<DbReport | null>(null);

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (search && !r.title.includes(search) && !r.description.includes(search) && !r.region.includes(search)) return false;
      return true;
    });
  }, [reports, statusFilter, search]);

  // Stats
  const stats = useMemo(() => {
    const byCategory = Object.keys(categoryLabels).map((key) => ({
      name: categoryLabels[key as keyof typeof categoryLabels],
      count: reports.filter((r) => r.category === key).length,
    }));
    const byRegion = Object.entries(
      reports.reduce((acc, r) => ({ ...acc, [r.region]: (acc[r.region] || 0) + 1 }), {} as Record<string, number>)
    )
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
    const byStatus = Object.keys(statusLabels).map((key) => ({
      name: statusLabels[key as keyof typeof statusLabels],
      count: reports.filter((r) => r.status === key).length,
    }));
    return { byCategory, byRegion, byStatus };
  }, [reports]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-muted-foreground">جاري التحميل...</div>
      </div>
    );
  }

  const chartConfig = {
    count: { label: "العدد", color: "hsl(var(--primary))" },
  };

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* Header */}
      <header className="border-b border-border bg-card px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <MapPin className="h-4 w-4 text-primary-foreground" />
          </div>
          <h1 className="text-lg font-bold">لوحة التحكم</h1>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/")}>
            <ChevronRight className="h-4 w-4 ml-1" />
            العودة للخريطة
          </Button>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reports.length}</p>
                <p className="text-xs text-muted-foreground">إجمالي البلاغات</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reports.filter((r) => r.status === "new").length}</p>
                <p className="text-xs text-muted-foreground">بلاغات جديدة</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{reports.filter((r) => r.status === "fixed").length}</p>
                <p className="text-xs text-muted-foreground">تم إصلاحه</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{profiles.length}</p>
                <p className="text-xs text-muted-foreground">المستخدمين</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} dir="rtl">
          <TabsList>
            <TabsTrigger value="reports" className="gap-1">
              <FileText className="h-4 w-4" /> البلاغات
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-1">
              <BarChart3 className="h-4 w-4" /> الإحصائيات
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-1">
              <Users className="h-4 w-4" /> المستخدمون
            </TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="بحث في البلاغات..."
                  className="pr-8"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الحالات</SelectItem>
                  <SelectItem value="new">جديد</SelectItem>
                  <SelectItem value="in_review">قيد المراجعة</SelectItem>
                  <SelectItem value="in_progress">قيد الإصلاح</SelectItem>
                  <SelectItem value="fixed">تم الإصلاح</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">البلاغ</TableHead>
                      <TableHead className="text-right">الجهة</TableHead>
                      <TableHead className="text-right">النوع</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">التاريخ</TableHead>
                      <TableHead className="text-right">إجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReports.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          لا توجد بلاغات
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredReports.map((report) => (
                        <TableRow key={report.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{report.title}</p>
                              <p className="text-xs text-muted-foreground line-clamp-1">{report.description}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <span className="text-sm">{report.region}</span>
                              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => openLocationEditor(report)}>
                                <Edit2 className="h-3 w-3 text-muted-foreground" />
                              </Button>
                            </div>
                            {(report.province || report.municipality) && (
                              <p className="text-[10px] text-muted-foreground">
                                {[report.province, report.municipality].filter(Boolean).join(" ← ")}
                              </p>
                            )}
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">
                              {categoryIcons[report.category as keyof typeof categoryIcons]}{" "}
                              {categoryLabels[report.category as keyof typeof categoryLabels]}
                            </span>
                          </TableCell>
                          <TableCell>
                            <Select
                              value={report.status}
                              onValueChange={(v) => updateReportStatus(report.id, v)}
                            >
                              <SelectTrigger className="h-7 text-xs w-[130px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new">جديد</SelectItem>
                                <SelectItem value="in_review">قيد المراجعة</SelectItem>
                                <SelectItem value="in_progress">قيد الإصلاح</SelectItem>
                                <SelectItem value="fixed">تم الإصلاح</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(report.created_at).toLocaleDateString("ar-MA")}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button variant="ghost" size="sm" onClick={() => setViewingReport(report)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-destructive hover:text-destructive"
                                onClick={() => deleteReport(report.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">البلاغات حسب الجهة</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px]">
                    <BarChart data={stats.byRegion} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="hsl(var(--primary))" radius={4} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">البلاغات حسب النوع</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[300px]">
                    <PieChart>
                      <Pie
                        data={stats.byCategory.filter((c) => c.count > 0)}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={({ name, count }) => `${name}: ${count}`}
                      >
                        {stats.byCategory.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm">البلاغات حسب الحالة</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[250px]">
                    <BarChart data={stats.byStatus}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" radius={6}>
                        {stats.byStatus.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">المستخدم</TableHead>
                      <TableHead className="text-right">تاريخ التسجيل</TableHead>
                      <TableHead className="text-right">الدور</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profiles.map((profile) => {
                      const userRole = userRoles.find((r) => r.user_id === profile.user_id);
                      return (
                        <TableRow key={profile.id}>
                          <TableCell>
                            <p className="font-medium text-sm">{profile.full_name || "بدون اسم"}</p>
                            <p className="text-xs text-muted-foreground">{profile.user_id.slice(0, 8)}...</p>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(profile.created_at).toLocaleDateString("ar-MA")}
                          </TableCell>
                          <TableCell>
                            <Select
                              value={userRole?.role || "user"}
                              onValueChange={(v) => updateUserRole(profile.user_id, v as "admin" | "moderator" | "user")}
                            >
                              <SelectTrigger className="h-7 text-xs w-[120px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">مستخدم</SelectItem>
                                <SelectItem value="moderator">مشرف</SelectItem>
                                <SelectItem value="admin">مسؤول</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Location Edit Dialog */}
      <Dialog open={!!editingReport} onOpenChange={() => setEditingReport(null)}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              تعديل الموقع الإداري
            </DialogTitle>
          </DialogHeader>
          {editingReport && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">البلاغ: {editingReport.title}</p>
              <div className="space-y-3 p-3 rounded-lg bg-muted/30 border border-border">
                <div className="space-y-2">
                  <Label className="text-xs">الجهة</Label>
                  <Select value={editRegion} onValueChange={(v) => { setEditRegion(v); setEditProvince(""); setEditMunicipality(""); }}>
                    <SelectTrigger><SelectValue placeholder="اختر الجهة" /></SelectTrigger>
                    <SelectContent>
                      {editRegions.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {editProvinces.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs">العمالة / الإقليم</Label>
                    <Select value={editProvince} onValueChange={(v) => { setEditProvince(v); setEditMunicipality(""); }}>
                      <SelectTrigger><SelectValue placeholder="اختر العمالة" /></SelectTrigger>
                      <SelectContent>
                        {editProvinces.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {editMunicipalities.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs">الجماعة / المقاطعة</Label>
                    <Select value={editMunicipality} onValueChange={setEditMunicipality}>
                      <SelectTrigger><SelectValue placeholder="اختر الجماعة" /></SelectTrigger>
                      <SelectContent>
                        {editMunicipalities.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setEditingReport(null)}>إلغاء</Button>
                <Button onClick={saveLocation} disabled={!editRegion}>
                  <Save className="h-4 w-4 ml-1" />
                  حفظ
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Report Detail Dialog (Admin) */}
      <Dialog open={!!viewingReport} onOpenChange={() => setViewingReport(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              {viewingReport && (
                <>
                  <span className="text-xl">{categoryIcons[viewingReport.category as keyof typeof categoryIcons]}</span>
                  <span>{viewingReport.title}</span>
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {viewingReport && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant="outline">
                  {categoryLabels[viewingReport.category as keyof typeof categoryLabels]}
                </Badge>
                <Badge className={`border-0 ${statusColors[viewingReport.status as keyof typeof statusColors]}`}>
                  {statusLabels[viewingReport.status as keyof typeof statusLabels]}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed">{viewingReport.description}</p>
              {viewingReport.image_urls && viewingReport.image_urls.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {viewingReport.image_urls.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="rounded-lg overflow-hidden border border-border aspect-square block">
                      <img src={url} alt={`صورة ${i + 1}`} className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
              <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border text-sm">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{viewingReport.region}</span>
                  {viewingReport.province && <span className="text-muted-foreground">← {viewingReport.province}</span>}
                  {viewingReport.municipality && <span className="text-muted-foreground">← {viewingReport.municipality}</span>}
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">{new Date(viewingReport.created_at).toLocaleDateString("ar-MA")}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  الكاتب: {viewingReport.author_name} | الإحداثيات: {viewingReport.lat.toFixed(4)}, {viewingReport.lng.toFixed(4)}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
