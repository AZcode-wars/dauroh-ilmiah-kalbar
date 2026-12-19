"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Radio,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  BroadcastStatus,
  EventBroadcast,
  EventInfoPayload,
  EventNote,
  EventRule,
} from "@/types/event-info";

type TabKey = "rules" | "broadcast" | "notes";
type EditableItem = EventRule | EventNote;

const STATUS_LABELS: Record<BroadcastStatus, string> = {
  tersedia: "Tersedia",
  menyusul: "Info menyusul",
  offline_only: "Hanya offline",
};

export default function EventInfoManager() {
  const [activeTab, setActiveTab] = useState<TabKey>("rules");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rules, setRules] = useState<EventRule[]>([]);
  const [notes, setNotes] = useState<EventNote[]>([]);
  const [broadcast, setBroadcast] = useState<EventBroadcast>({
    id: "",
    status: "menyusul",
    title: "Siaran & Rekaman Kajian",
    description: "",
    live_label: "",
    live_url: null,
    archive_label: "",
    archive_url: null,
    updated_at: new Date(0).toISOString(),
  });
  const [savingBroadcast, setSavingBroadcast] = useState(false);

  // Dialog state untuk tambah/edit tata tertib & catatan panitia
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTarget, setDialogTarget] = useState<"rules" | "notes">("rules");
  const [editingItem, setEditingItem] = useState<EditableItem | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formBody, setFormBody] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [submittingItem, setSubmittingItem] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/event-info", { cache: "no-store" });
      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.message || "Gagal memuat data informasi");
      }
      const json: { data: EventInfoPayload } = await res.json();
      setRules(json.data.rules);
      setNotes(json.data.notes);
      setBroadcast(json.data.broadcast);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Pastikan migrasi SQL 004_add_event_info_tables.sql sudah dijalankan."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchInitial() {
      try {
        const res = await fetch("/api/admin/event-info", { cache: "no-store" });
        if (!res.ok) {
          const err = await res.json().catch(() => null);
          throw new Error(err?.message || "Gagal memuat data informasi");
        }
        const json: { data: EventInfoPayload } = await res.json();
        if (!cancelled) {
          setRules(json.data.rules);
          setNotes(json.data.notes);
          setBroadcast(json.data.broadcast);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Pastikan migrasi SQL 004_add_event_info_tables.sql sudah dijalankan."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  function openCreateDialog(target: "rules" | "notes") {
    setDialogTarget(target);
    setEditingItem(null);
    setFormTitle("");
    setFormBody("");
    setFormActive(true);
    setDialogOpen(true);
  }

  function openEditDialog(target: "rules" | "notes", item: EditableItem) {
    setDialogTarget(target);
    setEditingItem(item);
    setFormTitle(item.title);
    setFormBody(item.body);
    setFormActive(item.is_active);
    setDialogOpen(true);
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }

    setSubmittingItem(true);
    const basePath =
      dialogTarget === "rules" ? "/api/admin/event-rules" : "/api/admin/event-notes";

    try {
      const res = await fetch(
        editingItem ? `${basePath}/${editingItem.id}` : basePath,
        {
          method: editingItem ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: formTitle.trim(),
            body: formBody.trim(),
            is_active: formActive,
          }),
        }
      );

      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.message || "Gagal menyimpan data");
        return;
      }

      if (dialogTarget === "rules") {
        setRules((prev) =>
          editingItem
            ? prev.map((r) => (r.id === editingItem.id ? json.data : r))
            : [...prev, json.data]
        );
      } else {
        setNotes((prev) =>
          editingItem
            ? prev.map((n) => (n.id === editingItem.id ? json.data : n))
            : [...prev, json.data]
        );
      }

      toast.success(json?.message || "Berhasil disimpan");
      setDialogOpen(false);
    } catch {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setSubmittingItem(false);
    }
  }

  async function handleToggleActive(target: "rules" | "notes", item: EditableItem) {
    setBusyId(item.id);
    const basePath =
      target === "rules" ? "/api/admin/event-rules" : "/api/admin/event-notes";
    try {
      const res = await fetch(`${basePath}/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !item.is_active }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.message || "Gagal mengubah status");
        return;
      }
      if (target === "rules") {
        setRules((prev) => prev.map((r) => (r.id === item.id ? json.data : r)));
      } else {
        setNotes((prev) => prev.map((n) => (n.id === item.id ? json.data : n)));
      }
      toast.success(
        json.data.is_active ? "Item ditampilkan di landing page" : "Item disembunyikan"
      );
    } catch {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteItem(target: "rules" | "notes", id: string) {
    setBusyId(id);
    const basePath =
      target === "rules" ? "/api/admin/event-rules" : "/api/admin/event-notes";
    try {
      const res = await fetch(`${basePath}/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.message || "Gagal menghapus item");
        return;
      }
      if (target === "rules") {
        setRules((prev) => prev.filter((r) => r.id !== id));
      } else {
        setNotes((prev) => prev.filter((n) => n.id !== id));
      }
      toast.success(json?.message || "Item berhasil dihapus");
    } catch {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(
    target: "rules" | "notes",
    index: number,
    direction: "up" | "down"
  ) {
    const list = target === "rules" ? rules : notes;
    const swapIdx = direction === "up" ? index - 1 : index + 1;
    if (swapIdx < 0 || swapIdx >= list.length) return;

    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(swapIdx, 0, moved);

    const prevSnapshot = list;
    if (target === "rules") setRules(next);
    else setNotes(next);

    const orderPath =
      target === "rules"
        ? "/api/admin/event-rules/order"
        : "/api/admin/event-notes/order";

    try {
      const res = await fetch(orderPath, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: next.map((i) => i.id) }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        if (target === "rules") setRules(prevSnapshot);
        else setNotes(prevSnapshot);
        toast.error(json?.message || "Gagal menyimpan urutan");
        return;
      }
      if (target === "rules") setRules(json.data);
      else setNotes(json.data);
      toast.success("Urutan disimpan");
    } catch {
      if (target === "rules") setRules(prevSnapshot);
      else setNotes(prevSnapshot);
      toast.error("Terjadi kesalahan sistem");
    }
  }

  async function handleSaveBroadcast(e: React.FormEvent) {
    e.preventDefault();
    setSavingBroadcast(true);
    try {
      const res = await fetch("/api/admin/event-broadcast", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: broadcast.status,
          title: broadcast.title,
          description: broadcast.description,
          live_label: broadcast.live_label,
          live_url: broadcast.live_url ?? "",
          archive_label: broadcast.archive_label,
          archive_url: broadcast.archive_url ?? "",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(json?.errors?.[0]?.message || json?.message || "Gagal menyimpan");
        return;
      }
      setBroadcast(json.data);
      toast.success(json?.message || "Info siaran kajian berhasil disimpan");
    } catch {
      toast.error("Terjadi kesalahan sistem");
    } finally {
      setSavingBroadcast(false);
    }
  }

  function renderItemList(target: "rules" | "notes", items: EditableItem[]) {
    const label = target === "rules" ? "Tata Tertib" : "Catatan Panitia";
    return (
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-sans text-base font-semibold text-foreground">
              {label}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {items.length} item tersimpan ·{" "}
              {items.filter((i) => i.is_active).length} aktif di landing page
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => openCreateDialog(target)}
            className="gap-1.5 bg-brand-royal hover:bg-brand-ocean text-primary-foreground"
          >
            <Plus className="w-4 h-4" />
            Tambah {target === "rules" ? "Aturan" : "Catatan"}
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            Belum ada {label.toLowerCase()}. Klik tombol tambah untuk mulai mengisi.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="px-5 py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="font-mono text-xs text-brand-royal tabular-nums pt-1 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-sm text-foreground">
                        {item.title}
                      </p>
                      {!item.is_active && (
                        <Badge variant="secondary" className="text-[11px]">
                          Nonaktif
                        </Badge>
                      )}
                    </div>
                    {item.body && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.body}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 self-end sm:self-start">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Naikkan urutan"
                    disabled={idx === 0 || busyId === item.id}
                    onClick={() => handleMove(target, idx, "up")}
                  >
                    <ArrowUp className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Turunkan urutan"
                    disabled={idx === items.length - 1 || busyId === item.id}
                    onClick={() => handleMove(target, idx, "down")}
                  >
                    <ArrowDown className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label={item.is_active ? "Sembunyikan" : "Tampilkan"}
                    disabled={busyId === item.id}
                    onClick={() => handleToggleActive(target, item)}
                  >
                    {item.is_active ? (
                      <Eye className="w-4 h-4 text-status-success" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-muted-foreground" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    aria-label="Edit item"
                    disabled={busyId === item.id}
                    onClick={() => openEditDialog(target, item)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        aria-label="Hapus item"
                        disabled={busyId === item.id}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Hapus {label}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Item &ldquo;{item.title}&rdquo; akan dihapus permanen dari database.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeleteItem(target, item.id)}
                          className="bg-destructive hover:bg-destructive/90"
                        >
                          Hapus
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground gap-2 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" />
        Memuat data informasi...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 space-y-3">
        <p className="text-sm font-medium text-destructive">{error}</p>
        <Button variant="outline" size="sm" onClick={loadData}>
          Coba Lagi
        </Button>
      </div>
    );
  }

  const tabs: { key: TabKey; label: string }[] = [
    { key: "rules", label: `Tata Tertib (${rules.length})` },
    { key: "broadcast", label: "Info Siaran Kajian" },
    { key: "notes", label: `Catatan Panitia (${notes.length})` },
  ];

  return (
    <div className="space-y-5">
      {/* Tab Navigasi */}
      <div
        role="tablist"
        aria-label="Kelola informasi penting"
        className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`shrink-0 h-9 px-4 rounded-lg text-sm font-medium transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal ${
                isActive
                  ? "bg-brand-royal text-primary-foreground border-brand-royal"
                  : "bg-card text-brand-body border-border hover:bg-muted"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Konten Tab */}
      {activeTab === "rules" && renderItemList("rules", rules)}
      {activeTab === "notes" && renderItemList("notes", notes)}

      {activeTab === "broadcast" && (
        <form
          onSubmit={handleSaveBroadcast}
          className="bg-card border border-border rounded-xl p-5 md:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-2.5">
              <Radio className="w-4 h-4 text-brand-royal" strokeWidth={1.5} />
              <div>
                <h2 className="font-sans text-base font-semibold text-foreground">
                  Info Siaran Kajian
                </h2>
                <p className="text-xs text-muted-foreground">
                  Atur status siaran langsung dan tautan rekaman kajian
                </p>
              </div>
            </div>
            <Badge variant="outline" className="font-mono text-xs">
              {STATUS_LABELS[broadcast.status]}
            </Badge>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="broadcast-status">Status Siaran</Label>
              <Select
                value={broadcast.status}
                onValueChange={(value: BroadcastStatus) =>
                  setBroadcast((prev) => ({ ...prev, status: value }))
                }
              >
                <SelectTrigger id="broadcast-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tersedia">Tersedia</SelectItem>
                  <SelectItem value="menyusul">Info menyusul</SelectItem>
                  <SelectItem value="offline_only">Hanya offline</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="broadcast-title">Judul Kartu</Label>
              <Input
                id="broadcast-title"
                value={broadcast.title}
                onChange={(e) =>
                  setBroadcast((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Siaran & Rekaman Kajian"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="broadcast-desc">Deskripsi Singkat</Label>
            <Textarea
              id="broadcast-desc"
              rows={3}
              value={broadcast.description}
              onChange={(e) =>
                setBroadcast((prev) => ({ ...prev, description: e.target.value }))
              }
              placeholder="Jelaskan jadwal siaran langsung atau ketersediaan rekaman..."
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-2">
              <Label htmlFor="live-label">Label Kanal Live</Label>
              <Input
                id="live-label"
                value={broadcast.live_label}
                onChange={(e) =>
                  setBroadcast((prev) => ({ ...prev, live_label: e.target.value }))
                }
                placeholder="Live Streaming YouTube"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="live-url">URL Kanal Live (opsional)</Label>
              <Input
                id="live-url"
                type="url"
                value={broadcast.live_url ?? ""}
                onChange={(e) =>
                  setBroadcast((prev) => ({
                    ...prev,
                    live_url: e.target.value || null,
                  }))
                }
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="archive-label">Label Arsip / Rekaman</Label>
              <Input
                id="archive-label"
                value={broadcast.archive_label}
                onChange={(e) =>
                  setBroadcast((prev) => ({
                    ...prev,
                    archive_label: e.target.value,
                  }))
                }
                placeholder="Rekaman Audio Telegram"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="archive-url">URL Arsip / Rekaman (opsional)</Label>
              <Input
                id="archive-url"
                type="url"
                value={broadcast.archive_url ?? ""}
                onChange={(e) =>
                  setBroadcast((prev) => ({
                    ...prev,
                    archive_url: e.target.value || null,
                  }))
                }
                placeholder="https://t.me/..."
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={savingBroadcast}
              className="gap-2 bg-brand-royal hover:bg-brand-ocean text-primary-foreground"
            >
              {savingBroadcast ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Simpan Perubahan
            </Button>
          </div>
        </form>
      )}

      {/* Dialog Tambah / Edit Item */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit" : "Tambah"}{" "}
              {dialogTarget === "rules" ? "Tata Tertib" : "Catatan Panitia"}
            </DialogTitle>
            <DialogDescription>
              Perubahan yang disimpan akan langsung tampil di halaman utama saat dibuka pengunjung.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveItem} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="item-title">Judul</Label>
              <Input
                id="item-title"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder={
                  dialogTarget === "rules"
                    ? "Mis. Hadir tepat waktu di majelis"
                    : "Mis. Konfirmasi ulang sebelum berangkat"
                }
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-body">Keterangan (opsional)</Label>
              <Textarea
                id="item-body"
                rows={3}
                value={formBody}
                onChange={(e) => setFormBody(e.target.value)}
                placeholder="Tambahkan penjelasan singkat..."
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formActive}
                onChange={(e) => setFormActive(e.target.checked)}
                className="rounded border-input accent-brand-royal"
              />
              Tampilkan di halaman utama
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={submittingItem}
                className="gap-2 bg-brand-royal hover:bg-brand-ocean text-primary-foreground"
              >
                {submittingItem && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
