"use client";

import { useState } from "react";
import { formatToWIB } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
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
import { Trash2, Loader2, ClipboardCheck, Undo2 } from "lucide-react";
import type { Peserta } from "@/types/peserta";
import { JENIS_KENDARAAN } from "@/lib/constants";
import { getPesertaHeadcount } from "@/lib/headcount";

type PesertaDetailModalProps = {
  peserta: Peserta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "active" | "trash";
  onDeleted?: () => void;
  onUpdated?: (peserta: Peserta) => void;
  onRestored?: () => void;
  onPermanentlyDeleted?: () => void;
};

// Modal detail peserta dengan aksi sesuai konteks (beranda atau sampah)
export default function PesertaDetailModal({
  peserta,
  open,
  onOpenChange,
  mode = "active",
  onDeleted,
  onUpdated,
  onRestored,
  onPermanentlyDeleted,
}: PesertaDetailModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [marking, setMarking] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [deletingPermanent, setDeletingPermanent] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/peserta/${peserta.id}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      onDeleted?.();
      onOpenChange(false);
    } catch {
      // Silent — error handled by parent
    } finally {
      setDeleting(false);
    }
  }

  async function handleRestore() {
    setRestoring(true);
    try {
      const res = await fetch(`/api/admin/peserta/${peserta.id}/restore`, {
        method: "PATCH",
      });
      if (!res.ok) return;
      onRestored?.();
      onOpenChange(false);
    } catch {
      // Silent — error handled by parent
    } finally {
      setRestoring(false);
    }
  }

  async function handlePermanentDelete() {
    setDeletingPermanent(true);
    try {
      const res = await fetch(`/api/admin/peserta/${peserta.id}/permanent`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      onPermanentlyDeleted?.();
      onOpenChange(false);
    } catch {
      // Silent — error handled by parent
    } finally {
      setDeletingPermanent(false);
    }
  }

  async function handleToggleHadir() {
    setMarking(true);
    try {
      const res = await fetch(`/api/admin/peserta/${peserta.id}/kehadiran`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hadir: !peserta.is_hadir }),
      });
      if (res.ok) {
        const updated: Peserta = {
          ...peserta,
          is_hadir: !peserta.is_hadir,
          hadir_at: !peserta.is_hadir ? new Date().toISOString() : null,
        };
        onUpdated?.(updated);
      }
    } catch {
      // Silent — error handled by parent
    } finally {
      setMarking(false);
    }
  }

  const kendaraanLabel = JENIS_KENDARAAN.find((k) => k.value === peserta.jenis_kendaraan)?.label;
  // Headcount selalu menyertakan pendaftar + seluruh rincian rombongan
  const headcount = getPesertaHeadcount(
    peserta.rombongan_ikhwan_dewasa,
    peserta.rombongan_ikhwan_anak,
    peserta.rombongan_akhwat_dewasa,
    peserta.rombongan_akhwat_anak,
  );
  // Jumlah anggota rombongan tanpa pendaftar
  const totalRombongan =
    peserta.rombongan_ikhwan_dewasa +
    peserta.rombongan_ikhwan_anak +
    peserta.rombongan_akhwat_dewasa +
    peserta.rombongan_akhwat_anak;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl text-brand-navy">
            {peserta.nama}
          </DialogTitle>
          <DialogDescription>
            Detail lengkap data peserta
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 text-sm">
          {/* Status badges */}
          <div className="flex flex-wrap gap-2">
            <Badge
              variant="secondary"
              className={
                peserta.menginap
                  ? "bg-brand-ice text-brand-royal"
                  : "bg-muted text-muted-foreground"
              }
            >
              {peserta.menginap ? "Menginap" : "Tidak Menginap"}
            </Badge>
            {peserta.membawa_rombongan && (
              <Badge variant="secondary" className="bg-brand-gold/30 text-brand-navy">
                Rombongan ({totalRombongan} org)
              </Badge>
            )}
            <Badge
              variant="secondary"
              className={
                peserta.is_hadir
                  ? "bg-status-success/15 text-status-success"
                  : "bg-muted text-muted-foreground"
              }
            >
              {peserta.is_hadir ? "Hadir" : "Belum Hadir"}
            </Badge>
            <Badge variant="secondary">{kendaraanLabel}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-background p-4">
            <DataRow label="Nomor WA" value={peserta.nomor_wa} />
            <DataRow label="Asal" value={peserta.asal} />
            <DataRow
              label="Jenis Kelamin"
              value={peserta.jenis_kelamin === "ikhwan" ? "Ikhwan Dewasa" : "Akhwat Dewasa"}
            />
            <DataRow label="Headcount" value={`${headcount} orang`} />
            <DataRow
              label="Keberangkatan"
              value={
                peserta.tipe_waktu_berangkat === "jam_pasti"
                  ? formatToWIB(peserta.waktu_berangkat)
                  : peserta.deskripsi_berangkat ?? "-"
              }
            />
            <DataRow
              label="Kepulangan"
              value={
                peserta.tipe_waktu_kepulangan === "jam_pasti"
                  ? formatToWIB(peserta.waktu_kepulangan)
                  : peserta.deskripsi_kepulangan ?? "-"
              }
            />
            <DataRow label="Tgl Daftar" value={formatToWIB(peserta.created_at)} />
            <DataRow label="Nomor Kendaraan" value={peserta.nomor_kendaraan ?? "-"} />
            {peserta.membawa_rombongan && (
              <>
                <DataRow label="Amir Safar" value={peserta.amir_safar ?? "-"} />
                <DataRow label="Driver" value={peserta.driver ?? "-"} />
                <DataRow
                  label="Rombongan"
                  className="col-span-2"
                  value={`Ikhwan: ${peserta.rombongan_ikhwan_dewasa} dewasa · ${peserta.rombongan_ikhwan_anak} anak\nAkhwat: ${peserta.rombongan_akhwat_dewasa} dewasa · ${peserta.rombongan_akhwat_anak} anak`}
                />
              </>
            )}
            {(peserta.jumlah_asatidzah > 0 || peserta.is_asatidzah) && (
              <DataRow
                label="Asatidzah"
                value={`${(peserta.is_asatidzah ? 1 : 0) + peserta.jumlah_asatidzah} org${peserta.is_asatidzah ? " (termasuk Anda)" : ""}`}
              />
            )}
            {peserta.keterangan != null && peserta.keterangan.trim().length > 0 && (
              <DataRow
                label="Keterangan"
                value={peserta.keterangan}
                className="col-span-2"
              />
            )}
          </div>
        </div>

        {/* Tombol Aksi */}
        {mode === "trash" ? (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={handleRestore}
              disabled={restoring || deletingPermanent}
              className="flex-1 gap-2 bg-brand-royal text-white hover:bg-brand-ocean"
            >
              {restoring ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Undo2 className="h-4 w-4" />
              )}
              Pulihkan
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  className="flex-1 gap-2"
                  disabled={restoring || deletingPermanent}
                >
                  {deletingPermanent ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Hapus Permanen
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus Permanen?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Data {peserta.nama} akan dihapus secara permanen dan tidak
                    bisa dikembalikan.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handlePermanentDelete}
                    disabled={deletingPermanent}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {deletingPermanent ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Ya, Hapus Permanen"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* Tombol Tandai Hadir / Batal Hadir */}
            <Button
              variant={peserta.is_hadir ? "destructive" : "default"}
              className={`flex-1 gap-2 ${peserta.is_hadir ? "" : "bg-brand-royal hover:bg-brand-ocean text-white"}`}
              onClick={handleToggleHadir}
              disabled={marking || deleting}
            >
              {marking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ClipboardCheck className="h-4 w-4" />
              )}
              {peserta.is_hadir ? "Batal Hadir" : "Tandai Hadir"}
            </Button>

            {/* Tombol Hapus dengan konfirmasi */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  className="flex-1 gap-2"
                  disabled={marking || deleting}
                >
                  <Trash2 className="h-4 w-4" />
                  Hapus Peserta
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus Peserta?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Peserta akan dipindahkan ke trash dan bisa dipulihkan kembali.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Batal</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={deleting}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    {deleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Ya, Hapus"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

// Baris data label-value di dalam modal detail
function DataRow({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      {/* whitespace-pre-line agar nilai multi-baris (rincian rombongan) tampil sebagai baris baru */}
      <p className="mt-0.5 text-[13px] font-medium whitespace-pre-line text-gray-800">
        {value}
      </p>
    </div>
  );
}
