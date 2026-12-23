"use client";

import { useState } from "react";
import { ArrowUpDown, Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KABUPATEN_KALBAR, JENIS_KENDARAAN } from "@/lib/constants";
import { Button } from "@/components/ui/button";

// Nilai filter panel yang dikelola oleh PesertaTable
export type FilterValues = {
  asal: string;
  menginap: string;
  kendaraan: string;
  rombongan: string;
  status: string;
};

type FilterBarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  filters: FilterValues;
  onFiltersChange: (filters: FilterValues) => void;
  sort: string;
  onSortChange: (value: string) => void;
};

const SORT_OPTIONS = [
  { value: "terbaru", label: "Terbaru" },
  { value: "terlama", label: "Terlama" },
  { value: "nama_asc", label: "Nama A–Z" },
  { value: "nama_desc", label: "Nama Z–A" },
  { value: "asal_asc", label: "Asal A–Z" },
];

const EMPTY_FILTERS: FilterValues = {
  asal: "",
  menginap: "",
  kendaraan: "",
  rombongan: "",
  status: "",
};

// Bar pencarian, tombol filter panel, dan dropdown pengurutan peserta
export default function FilterBar({
  search,
  onSearchChange,
  filters,
  onFiltersChange,
  sort,
  onSortChange,
}: FilterBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  const activeFilterCount = [
    filters.asal,
    filters.menginap,
    filters.kendaraan,
    filters.rombongan,
    filters.status,
  ].filter(Boolean).length;

  function updateFilter<K extends keyof FilterValues>(
    key: K,
    value: FilterValues[K],
  ) {
    onFiltersChange({ ...filters, [key]: value });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Cari nama, WA, atau asal..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Cari peserta"
            className="bg-white pl-9"
          />
        </div>

        <div className="flex items-center gap-2 sm:shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowFilters((prev) => !prev)}
            aria-expanded={showFilters}
            aria-label="Buka filter lanjutan"
            className={`gap-2 bg-white ${
              showFilters || activeFilterCount > 0
                ? "border-brand-royal/30 bg-brand-ice text-brand-royal hover:bg-brand-ice"
                : "hover:bg-brand-ice hover:text-brand-navy"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filter
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-royal px-1.5 text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <Select value={sort} onValueChange={onSortChange}>
            <SelectTrigger
              aria-label="Urutkan peserta"
              className="w-[150px] bg-white"
            >
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <SelectValue placeholder="Urutkan" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-background/60 p-3">
          <Select
            value={filters.asal || "all"}
            onValueChange={(value) =>
              updateFilter("asal", value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-full bg-white sm:w-[180px]">
              <SelectValue placeholder="Semua Asal" />
            </SelectTrigger>
            <SelectContent className="max-h-[13rem] overflow-y-auto [&::-webkit-scrollbar]:hidden">
              <SelectItem value="all">Semua Asal</SelectItem>
              {KABUPATEN_KALBAR.map((k) => (
                <SelectItem key={k} value={k}>
                  {k}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.menginap || "all"}
            onValueChange={(value) =>
              updateFilter("menginap", value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-full bg-white sm:w-[150px]">
              <SelectValue placeholder="Menginap?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Menginap</SelectItem>
              <SelectItem value="true">Ya</SelectItem>
              <SelectItem value="false">Tidak</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.kendaraan || "all"}
            onValueChange={(value) =>
              updateFilter("kendaraan", value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-full bg-white sm:w-[170px]">
              <SelectValue placeholder="Kendaraan" />
            </SelectTrigger>
            <SelectContent className="max-h-[13rem] overflow-y-auto [&::-webkit-scrollbar]:hidden">
              <SelectItem value="all">Semua Kendaraan</SelectItem>
              {JENIS_KENDARAAN.map((k) => (
                <SelectItem key={k.value} value={k.value}>
                  {k.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={filters.rombongan || "all"}
            onValueChange={(value) =>
              updateFilter("rombongan", value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-full bg-white sm:w-[160px]">
              <SelectValue placeholder="Rombongan?" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Rombongan</SelectItem>
              <SelectItem value="true">Ya</SelectItem>
              <SelectItem value="false">Tidak</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={filters.status || "all"}
            onValueChange={(value) =>
              updateFilter("status", value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-full bg-white sm:w-[170px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="confirmed">Terkonfirmasi</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="cancelled">Dibatalkan</SelectItem>
            </SelectContent>
          </Select>

          {activeFilterCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onFiltersChange({ ...EMPTY_FILTERS })}
              className="text-muted-foreground hover:text-red-600 sm:ml-auto"
            >
              Kosongkan Filter
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
