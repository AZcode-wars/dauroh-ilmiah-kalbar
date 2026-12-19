"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  Copy,
  MessageCircle,
  PlayCircle,
  Radio,
  ScrollText,
  StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import type {
  BroadcastStatus,
  EventBroadcast,
  EventNote,
  EventRule,
} from "@/types/event-info";

interface InformasiSectionProps {
  rules: EventRule[];
  notes: EventNote[];
  broadcast: EventBroadcast;
  contactWa: string;
}

const STATUS_META: Record<
  BroadcastStatus,
  { label: string; className: string }
> = {
  tersedia: {
    label: "Tersedia",
    className:
      "bg-status-success/10 text-status-success border-status-success/25",
  },
  menyusul: {
    label: "Info menyusul",
    className:
      "bg-brand-amber/10 text-brand-amber border-brand-amber/25",
  },
  offline_only: {
    label: "Hanya offline",
    className: "bg-muted text-muted-foreground border-border",
  },
};

const INITIAL_RULES_VISIBLE = 5;

export function InformasiSection({
  rules,
  notes,
  broadcast,
  contactWa,
}: InformasiSectionProps) {
  const [showAllRules, setShowAllRules] = useState(false);

  const visibleRules =
    showAllRules || rules.length <= INITIAL_RULES_VISIBLE
      ? rules
      : rules.slice(0, INITIAL_RULES_VISIBLE);

  const hasMoreRules = rules.length > INITIAL_RULES_VISIBLE;
  const statusMeta = STATUS_META[broadcast.status];

  const waUrl = buildWhatsAppUrl(
    contactWa,
    "Assalamu'alaikum, saya ingin bertanya terkait tata tertib atau informasi penting Dauroh Kalbar..."
  );

  async function handleCopyBroadcast() {
    const lines = [
      broadcast.title,
      `Status: ${statusMeta.label}`,
      broadcast.description,
      broadcast.live_url
        ? `${broadcast.live_label || "Siaran Langsung"}: ${broadcast.live_url}`
        : null,
      broadcast.archive_url
        ? `${broadcast.archive_label || "Rekaman Kajian"}: ${broadcast.archive_url}`
        : null,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast.success("Info siaran kajian disalin");
    } catch {
      toast.error("Gagal menyalin ke clipboard");
    }
  }

  return (
    <section
      id="informasi"
      className="scroll-mt-16 py-10 md:py-20 px-4 md:px-6 bg-background border-t border-border"
    >
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-brand-royal">
            Informasi penting
          </p>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-foreground leading-[1.15]">
            Hal Penting Sebelum Hadir
          </h2>
          <p className="text-brand-body font-sans text-sm md:text-base leading-relaxed">
            Ringkasan tata tertib majelis, info siaran kajian, dan catatan
            terbaru dari panitia
          </p>
        </div>

        {/* Bento Asimetris: desktop 7/5, tablet tata tertib penuh + 2 kolom di bawah, mobile 1 kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
          {/* 01. Tata Tertib Peserta */}
          <div className="lg:col-span-7 bg-card border border-border rounded-2xl overflow-hidden flex flex-col">
            <div className="px-5 md:px-6 py-4 md:py-5 border-b border-border flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ScrollText
                  className="w-4 h-4 text-brand-royal shrink-0"
                  strokeWidth={1.5}
                />
                <h3 className="font-sans text-base font-medium text-foreground">
                  Tata Tertib Peserta
                </h3>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {rules.length} poin
              </span>
            </div>

            {rules.length === 0 ? (
              <div className="px-6 py-10 text-sm text-muted-foreground">
                Tata tertib akan segera diperbarui panitia.
              </div>
            ) : (
              <ol className="divide-y divide-border flex-1">
                {visibleRules.map((rule, idx) => (
                  <li
                    key={rule.id}
                    className="px-5 md:px-6 py-4 flex items-start gap-4"
                  >
                    <span className="font-mono text-xs font-medium text-brand-royal tabular-nums pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="font-sans text-sm md:text-[15px] font-medium text-foreground">
                        {rule.title}
                      </p>
                      {rule.body && (
                        <p className="font-sans text-sm text-brand-body leading-relaxed">
                          {rule.body}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {hasMoreRules && (
              <div className="px-5 md:px-6 py-3 border-t border-border bg-background/40">
                <button
                  type="button"
                  onClick={() => setShowAllRules((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-royal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal rounded"
                >
                  {showAllRules
                    ? "Tampilkan lebih sedikit"
                    : `Lihat semua (${rules.length} poin)`}
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${
                      showAllRules ? "rotate-180" : ""
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Info Siaran Kajian + Catatan Panitia */}
          <div className="lg:col-span-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 lg:gap-5">
            {/* 02. Info Siaran Kajian */}
            <div className="bg-card border border-border rounded-2xl p-5 md:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Radio
                      className="w-4 h-4 text-brand-royal shrink-0"
                      strokeWidth={1.5}
                    />
                    <h3 className="font-sans text-base font-medium text-foreground">
                      {broadcast.title}
                    </h3>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium ${statusMeta.className}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                {broadcast.description && (
                  <p className="font-sans text-sm text-brand-body leading-relaxed">
                    {broadcast.description}
                  </p>
                )}

                {(broadcast.live_url || broadcast.archive_url) && (
                  <div className="pt-1 flex flex-col gap-2">
                    {broadcast.live_url && (
                      <a
                        href={broadcast.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0 truncate">
                          <Radio
                            className="w-4 h-4 text-brand-royal shrink-0"
                            strokeWidth={1.5}
                          />
                          <span className="truncate">
                            {broadcast.live_label || "Siaran Langsung"}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="w-4 h-4 text-muted-foreground shrink-0"
                          strokeWidth={1.5}
                        />
                      </a>
                    )}

                    {broadcast.archive_url && (
                      <a
                        href={broadcast.archive_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0 truncate">
                          <PlayCircle
                            className="w-4 h-4 text-brand-royal shrink-0"
                            strokeWidth={1.5}
                          />
                          <span className="truncate">
                            {broadcast.archive_label || "Rekaman Kajian"}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="w-4 h-4 text-muted-foreground shrink-0"
                          strokeWidth={1.5}
                        />
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-1 border-t border-border">
                <button
                  type="button"
                  onClick={handleCopyBroadcast}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-royal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal rounded"
                >
                  <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Salin info siaran
                </button>
              </div>
            </div>

            {/* 03. Catatan Panitia */}
            <div className="bg-card border border-border border-l-2 border-l-brand-amber rounded-2xl p-5 md:p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <StickyNote
                    className="w-4 h-4 text-brand-amber shrink-0"
                    strokeWidth={1.5}
                  />
                  <h3 className="font-sans text-base font-medium text-foreground">
                    Catatan Panitia
                  </h3>
                </div>

                {notes.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Belum ada catatan tambahan dari panitia.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {notes.map((note) => (
                      <li key={note.id} className="space-y-0.5">
                        <p className="font-sans text-sm font-medium text-foreground">
                          {note.title}
                        </p>
                        {note.body && (
                          <p className="font-sans text-sm text-brand-body leading-relaxed">
                            {note.body}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-2 border-t border-border">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-royal hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-royal rounded"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Tanya panitia via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
