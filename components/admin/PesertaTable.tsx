"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Trash2,
  MessageCircle,
  FileQuestionMark,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { buildWhatsAppUrl, buildFollowUpMessage } from "@/lib/whatsapp";
import TableSkeletonRows, {
  type SkeletonColumn,
} from "@/components/admin/TableSkeletonRows";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import PesertaDetailModal from "@/components/admin/PesertaDetailModal";
import FilterBar from "@/components/admin/FilterBar";
import type { FilterValues } from "@/components/admin/FilterBar";
import type { Peserta } from "@/types/peserta";
import { getPesertaHeadcount } from "@/lib/headcount";
import { formatToWIB } from "@/lib/dates";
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

const PAGE_SIZE = 10;

type QuickTab = "semua" | "ikhwan" | "akhwat" | "asatidzah" | "menginap";

const QUICK_TABS: { key: QuickTab; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "ikhwan", label: "Ikhwan" },
  { key: "akhwat", label: "Akhwat" },
  { key: "asatidzah", label: "Asatidzah" },
  { key: "menginap", label: "Menginap" },
];

const EMPTY_FILTERS: FilterValues = {
  asal: "",
  menginap: "",
  kendaraan: "",
  rombongan: "",
  status: "",
};

const PESERTA_SKELETON_COLUMNS: SkeletonColumn[] = [
  { widthClass: "w-5" },
  { widthClass: "w-32" },
  { widthClass: "w-24" },
  { widthClass: "w-24" },
  { widthClass: "w-12", pill: true },
  { widthClass: "w-12", pill: true },
  { widthClass: "w-8" },
  { widthClass: "w-28" },
  { widthClass: "w-16", pill: true },
  { widthClass: "w-24", pill: true },
  { widthClass: "w-24" },
  { widthClass: "w-24", actionsCount: 3 },
];

function matchesQuickTab(p: Peserta, tab: QuickTab): boolean {
  switch (tab) {
    case "ikhwan":
      return p.jenis_kelamin === "ikhwan";
    case "akhwat":
      return p.jenis_kelamin === "akhwat";
    case "asatidzah":
      return p.is_asatidzah || p.jumlah_asatidzah > 0;
    case "menginap":
      return p.menginap;
    default:
      return true;
  }
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sortedPages = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const result: (number | "ellipsis")[] = [];
  let previous = 0;

  for (const p of sortedPages) {
    if (p - previous > 1) {
      result.push("ellipsis");
    }
    result.push(p);
    previous = p;
  }

  return result;
}

// Tabel daftar peserta dengan fitur filter, search, sort, pagination, detail, dan hapus
export default function PesertaTable() {
  const [peserta, setPeserta] = useState<Peserta[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Peserta | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [activeTab, setActiveTab] = useState<QuickTab>("semua");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<FilterValues>({ ...EMPTY_FILTERS });
  const [sort, setSort] = useState("terbaru");
  const [page, setPage] = useState(1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/admin/peserta");
        if (res.ok) {
          const body = await res.json();
          if (!cancelled) setPeserta(body.data ?? []);
        }
      } catch {
        // Silent
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function reloadPeserta() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/peserta");
      if (res.ok) {
        const body = await res.json();
        setPeserta(body.data ?? []);
      }
    } catch {
      // Silent
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(tab: QuickTab) {
    setActiveTab(tab);
    setPage(1);
  }

  function handleSearchChange(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleFiltersChange(nextFilters: FilterValues) {
    setFilters(nextFilters);
    setPage(1);
  }

  function handleSortChange(value: string) {
    setSort(value);
    setPage(1);
  }

  function openDetail(p: Peserta) {
    setSelected(p);
    setModalOpen(true);
  }

  function handleFollowUp(p: Peserta) {
    if (p.status_konfirmasi === "confirmed") {
      toast.warning(`${p.nama} sudah terkonfirmasi!`);
      return;
    }
    if (p.status_konfirmasi === "cancelled") {
      toast.warning(`${p.nama} sudah membatalkan pendaftaran.`);
      return;
    }
    const konfirmasiUrl = `${window.location.origin}/konfirmasi`;
    const message = buildFollowUpMessage(p, konfirmasiUrl);
    const waUrl = buildWhatsAppUrl(p.nomor_wa, message);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  async function handleQuickDelete(id: string) {
    try {
      const res = await fetch(`/api/admin/peserta/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setPeserta((prev) => prev.filter((p) => p.id !== id));
      window.dispatchEvent(new Event("kehadiran-updated"));
    } catch {
      // Silent
    }
  }

  const panelFiltered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return peserta.filter((p) => {
      if (term) {
        const haystack = `${p.nama} ${p.nomor_wa} ${p.asal}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      if (filters.asal && p.asal !== filters.asal) return false;
      if (filters.menginap && String(p.menginap) !== filters.menginap) return false;
      if (filters.kendaraan && p.jenis_kendaraan !== filters.kendaraan) return false;
      if (
        filters.rombongan &&
        String(p.membawa_rombongan) !== filters.rombongan
      ) {
        return false;
      }
      if (filters.status && p.status_konfirmasi !== filters.status) return false;
      return true;
    });
  }, [peserta, search, filters]);

  const tabCounts = useMemo<Record<QuickTab, number>>(
    () => ({
      semua: panelFiltered.length,
      ikhwan: panelFiltered.filter((p) => matchesQuickTab(p, "ikhwan")).length,
      akhwat: panelFiltered.filter((p) => matchesQuickTab(p, "akhwat")).length,
      asatidzah: panelFiltered.filter((p) => matchesQuickTab(p, "asatidzah"))
        .length,
      menginap: panelFiltered.filter((p) => matchesQuickTab(p, "menginap"))
        .length,
    }),
    [panelFiltered],
  );

  const sortedPeserta = useMemo(() => {
    const filtered = panelFiltered.filter((p) => matchesQuickTab(p, activeTab));
    const sorted = [...filtered];

    switch (sort) {
      case "terlama":
        sorted.sort(
          (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at),
        );
        break;
      case "nama_asc":
        sorted.sort((a, b) =>
          a.nama.localeCompare(b.nama, "id", { sensitivity: "base" }),
        );
        break;
      case "nama_desc":
        sorted.sort((a, b) =>
          b.nama.localeCompare(a.nama, "id", { sensitivity: "base" }),
        );
        break;
      case "asal_asc":
        sorted.sort(
          (a, b) =>
            a.asal.localeCompare(b.asal, "id", { sensitivity: "base" }) ||
            a.nama.localeCompare(b.nama, "id", { sensitivity: "base" }),
        );
        break;
      default:
        sorted.sort(
          (a, b) => Date.parse(b.created_at) - Date.parse(a.created_at),
        );
    }

    return sorted;
  }, [panelFiltered, activeTab, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedPeserta.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pagedPeserta = sortedPeserta.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = sortedPeserta.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, sortedPeserta.length);
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <div className="flex flex-col">
      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
        {/* Quick Filter Tabs */}
        <div
          className="flex items-center gap-1 overflow-x-auto border-b border-border px-3 scrollbar-none sm:px-4"
          role="tablist"
          aria-label="Filter cepat peserta"
        >
          {QUICK_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleTabChange(tab.key)}
                className={`relative shrink-0 px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ocean ${
                  isActive
                    ? "text-brand-royal"
                    : "text-muted-foreground hover:text-brand-navy"
                }`}
              >
                {tab.label}{" "}
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                    isActive
                      ? "bg-brand-royal/10 text-brand-royal"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tabCounts[tab.key]}
                </span>
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-t-full bg-brand-royal" />
                )}
              </button>
            );
          })}
        </div>

        {/* Search & Controls Bar */}
        <div className="border-b border-border p-4">
          <FilterBar
            search={search}
            onSearchChange={handleSearchChange}
            filters={filters}
            onFiltersChange={handleFiltersChange}
            sort={sort}
            onSortChange={handleSortChange}
          />
        </div>

        {/* Tabel Data */}
        <Table aria-busy={loading}>
          <TableHeader>
            <TableRow className="bg-muted/70 hover:bg-muted/70">
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                No
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Nama Peserta
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Nomor WA
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Asal Daerah
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Menginap
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Rombongan
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Headcount
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Nomor Kendaraan
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Jenis Kelamin
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Tgl Daftar
              </TableHead>
              <TableHead className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Aksi
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableSkeletonRows rows={6} columns={PESERTA_SKELETON_COLUMNS} />
            ) : pagedPeserta.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={12}
                  className="py-12 text-center text-sm text-muted-foreground"
                >
                  <FileQuestionMark className="mx-auto mb-2 h-10 w-10 text-muted-foreground" />
                  {peserta.length === 0
                    ? "Belum ada peserta"
                    : "Tidak ada peserta yang sesuai filter"}
                </TableCell>
              </TableRow>
            ) : (
              pagedPeserta.map((p, i) => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer hover:bg-brand-ice/60"
                  onClick={() => openDetail(p)}
                >
                  <TableCell className="text-xs text-muted-foreground">
                    {startIndex + i + 1}
                  </TableCell>
                  <TableCell className="text-sm font-medium text-gray-800">
                    {p.nama}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {p.nomor_wa}
                  </TableCell>
                  <TableCell className="text-sm">{p.asal}</TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        p.menginap
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }
                    >
                      {p.menginap ? "Ya" : "Tidak"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        p.membawa_rombongan
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }
                    >
                      {p.membawa_rombongan ? "Ya" : "Tidak"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm font-medium">
                    {getPesertaHeadcount(
                      p.rombongan_ikhwan_dewasa,
                      p.rombongan_ikhwan_anak,
                      p.rombongan_akhwat_dewasa,
                      p.rombongan_akhwat_anak,
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {p.nomor_kendaraan ?? "-"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={
                        p.jenis_kelamin === "ikhwan"
                          ? "bg-brand-ice text-brand-royal"
                          : "bg-brand-gold/30 text-brand-navy"
                      }
                    >
                      {p.jenis_kelamin === "ikhwan" ? "Ikhwan" : "Akhwat"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {p.status_konfirmasi === "confirmed" ? (
                      <Badge
                        variant="secondary"
                        className="bg-emerald-50 text-emerald-700"
                      >
                        Terkonfirmasi
                      </Badge>
                    ) : p.status_konfirmasi === "cancelled" ? (
                      <Badge
                        variant="secondary"
                        className="bg-red-50 text-red-700"
                      >
                        Dibatalkan
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="bg-amber-50 text-amber-700"
                      >
                        Pending
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatToWIB(p.created_at)}
                  </TableCell>
                  <TableCell>
                    <div
                      className="flex items-center justify-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openDetail(p)}
                        aria-label={`Lihat detail ${p.nama}`}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`h-8 w-8 ${
                          p.status_konfirmasi === "pending"
                            ? "text-brand-royal hover:bg-brand-ice hover:text-brand-ocean"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        onClick={() => handleFollowUp(p)}
                        aria-label={`Follow up ${p.nama}`}
                        title={
                          p.status_konfirmasi === "pending"
                            ? "Follow up via WhatsApp"
                            : p.status_konfirmasi === "confirmed"
                              ? "Peserta sudah terkonfirmasi"
                              : "Pendaftaran dibatalkan"
                        }
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600"
                            aria-label={`Hapus ${p.nama}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Hapus Peserta?</AlertDialogTitle>
                            <AlertDialogDescription>
                              {p.nama} akan dipindahkan ke trash.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Batal</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleQuickDelete(p.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Ya, Hapus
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

        {/* Pagination Footer */}
        <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {sortedPeserta.length === 0
              ? "Menampilkan 0 dari 0 peserta"
              : `Menampilkan ${rangeStart}–${rangeEnd} dari ${sortedPeserta.length} peserta`}
          </p>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {pageNumbers.map((pageNumber, index) =>
              pageNumber === "ellipsis" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="px-1 text-xs text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <Button
                  key={pageNumber}
                  type="button"
                  variant={pageNumber === currentPage ? "default" : "ghost"}
                  size="icon"
                  className={`h-8 w-8 text-xs ${
                    pageNumber === currentPage
                      ? "bg-brand-royal text-white hover:bg-brand-ocean"
                      : "text-muted-foreground"
                  }`}
                  onClick={() => setPage(pageNumber)}
                  aria-label={`Halaman ${pageNumber}`}
                  aria-current={pageNumber === currentPage ? "page" : undefined}
                >
                  {pageNumber}
                </Button>
              ),
            )}

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {selected && (
        <PesertaDetailModal
          peserta={selected}
          open={modalOpen}
          onOpenChange={setModalOpen}
          onDeleted={() => {
            void reloadPeserta();
            window.dispatchEvent(new Event("kehadiran-updated"));
          }}
          onUpdated={(updated) => {
            setPeserta((prev) =>
              prev.map((x) => (x.id === updated.id ? updated : x)),
            );
            setSelected(updated);
            window.dispatchEvent(new Event("kehadiran-updated"));
          }}
        />
      )}
    </div>
  );
}
