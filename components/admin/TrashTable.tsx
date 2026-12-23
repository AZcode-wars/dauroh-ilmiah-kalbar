"use client";

import { useEffect, useState } from "react";
import { Eye, Loader2, Trash2, Undo2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import PesertaDetailModal from "@/components/admin/PesertaDetailModal";
import TableSkeletonRows, {
  type SkeletonColumn,
} from "@/components/admin/TableSkeletonRows";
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
import { formatToWIB } from "@/lib/dates";
import type { Peserta } from "@/types/peserta";

const TRASH_SKELETON_COLUMNS: SkeletonColumn[] = [
  { widthClass: "w-5" },
  { widthClass: "w-36" },
  { widthClass: "w-28" },
  { widthClass: "w-28" },
  { widthClass: "w-24", actionsCount: 3 },
];

// Tabel data peserta yang sudah di-soft-delete, dengan preview, restore, dan hapus permanen
export default function TrashTable() {
  const [trashed, setTrashed] = useState<Peserta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Peserta | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingAll, setDeletingAll] = useState(false);

  // Memuat data trash
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/peserta/trash");
        if (res.ok) {
          const body = await res.json();
          if (!cancelled) setTrashed(body.data ?? []);
        }
      } catch {
        // Silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function openDetail(p: Peserta) {
    setSelected(p);
    setModalOpen(true);
  }

  async function handleRestore(id: string) {
    if (restoringId || deletingId || deletingAll) return;
    setRestoringId(id);
    try {
      const res = await fetch(`/api/admin/peserta/${id}/restore`, {
        method: "PATCH",
      });
      if (!res.ok) return;
      setTrashed((prev) => prev.filter((p) => p.id !== id));
      if (selected?.id === id) {
        setModalOpen(false);
        setSelected(null);
      }
      window.dispatchEvent(new Event("kehadiran-updated"));
    } catch {
      // Silent
    } finally {
      setRestoringId(null);
    }
  }

  async function handlePermanentDelete(id: string) {
    if (restoringId || deletingId || deletingAll) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/peserta/${id}/permanent`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setTrashed((prev) => prev.filter((p) => p.id !== id));
      if (selected?.id === id) {
        setModalOpen(false);
        setSelected(null);
      }
    } catch {
      // Silent
    } finally {
      setDeletingId(null);
    }
  }

  async function handleDeleteAll() {
    if (deletingAll) return;
    setDeletingAll(true);
    try {
      const res = await fetch("/api/admin/peserta/trash", {
        method: "DELETE",
      });
      if (!res.ok) return;
      setTrashed([]);
      setModalOpen(false);
      setSelected(null);
    } catch {
      // Silent
    } finally {
      setDeletingAll(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {/* Toolbar aksi massal */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {loading
            ? "Memuat data sampah..."
            : `${trashed.length} peserta di sampah`}
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="destructive"
              size="sm"
              disabled={loading || trashed.length === 0 || deletingAll}
              className="gap-2"
            >
              {deletingAll ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Hapus Semua
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Semua Data Sampah?</AlertDialogTitle>
              <AlertDialogDescription>
                Sebanyak {trashed.length} peserta di sampah akan dihapus secara
                permanen dan tidak bisa dikembalikan.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteAll}
                disabled={deletingAll}
                className="bg-red-600 hover:bg-red-700"
              >
                {deletingAll ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Ya, Hapus Semua"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="relative min-h-0 flex-1 overflow-auto scrollbar-thin rounded-lg border border-border bg-white">
        <Table aria-busy={loading}>
          <TableHeader>
            <TableRow className="bg-muted">
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                No
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Nama
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                WA
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Dihapus Pada
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeletonRows rows={5} columns={TRASH_SKELETON_COLUMNS} />
            ) : trashed.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  <Trash2 className="mx-auto h-10 w-10 text-muted-foreground mb-2" />
                  Sampah kosong
                </TableCell>
              </TableRow>
            ) : (
              trashed.map((p, i) => (
                <TableRow key={p.id}>
                  <TableCell className="text-xs text-muted-foreground">
                    {i + 1}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-gray-800">
                    {p.nama}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {p.nomor_wa}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatToWIB(p.deleted_at)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:bg-brand-ice hover:text-brand-royal"
                        onClick={() => openDetail(p)}
                        aria-label={`Lihat detail ${p.nama}`}
                        title="Lihat detail"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-brand-royal hover:bg-brand-ice hover:text-brand-ocean"
                        onClick={() => handleRestore(p.id)}
                        disabled={
                          restoringId === p.id ||
                          deletingId === p.id ||
                          deletingAll
                        }
                        aria-label={`Pulihkan ${p.nama}`}
                        title="Pulihkan"
                      >
                        {restoringId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Undo2 className="h-4 w-4" />
                        )}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600"
                            disabled={
                              restoringId === p.id ||
                              deletingId === p.id ||
                              deletingAll
                            }
                            aria-label={`Hapus permanen ${p.nama}`}
                            title="Hapus permanen"
                          >
                            {deletingId === p.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Hapus Permanen?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Data {p.nama} akan dihapus secara permanen dan
                              tidak bisa dikembalikan.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handlePermanentDelete(p.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Ya, Hapus Permanen
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {selected && (
        <PesertaDetailModal
          peserta={selected}
          open={modalOpen}
          onOpenChange={(open) => {
            setModalOpen(open);
            if (!open) setSelected(null);
          }}
          mode="trash"
          onRestored={() => {
            setTrashed((prev) => prev.filter((p) => p.id !== selected.id));
            window.dispatchEvent(new Event("kehadiran-updated"));
          }}
          onPermanentlyDeleted={() => {
            setTrashed((prev) => prev.filter((p) => p.id !== selected.id));
          }}
        />
      )}
    </div>
  );
}
