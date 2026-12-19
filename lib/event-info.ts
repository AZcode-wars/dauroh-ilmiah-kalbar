import { z } from "zod";
import { supabaseAdmin } from "./supabase/server";
import type { EventBroadcast, EventInfoPayload, EventNote, EventRule } from "@/types/event-info";

const EPOCH = new Date(0).toISOString();

export const eventRuleRecordSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  body: z.string(),
  sort_order: z.number(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const eventNoteRecordSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  body: z.string(),
  sort_order: z.number(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const eventBroadcastRecordSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["tersedia", "menyusul", "offline_only"]),
  title: z.string(),
  description: z.string(),
  live_label: z.string(),
  live_url: z.string().nullable(),
  archive_label: z.string(),
  archive_url: z.string().nullable(),
  updated_at: z.string(),
});

export const FALLBACK_EVENT_BROADCAST: EventBroadcast = {
  id: "fallback-broadcast",
  status: "menyusul",
  title: "Siaran & Rekaman Kajian",
  description:
    "Informasi tautan siaran langsung dan arsip rekaman kajian akan diumumkan panitia menjelang hari pelaksanaan.",
  live_label: "Siaran Langsung",
  live_url: null,
  archive_label: "Rekaman Audio",
  archive_url: null,
  updated_at: EPOCH,
};

export const FALLBACK_EVENT_RULES: EventRule[] = [
  {
    id: "fallback-rule-1",
    title: "Hadir tepat waktu di majelis",
    body: "Mohon hadir 10–15 menit sebelum sesi dimulai agar tidak mengganggu jalannya kajian.",
    sort_order: 0,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-rule-2",
    title: "Menjaga ketenangan selama kajian",
    body: "Atur ponsel dalam mode senyap dan hindari percakapan yang tidak perlu di dalam masjid.",
    sort_order: 1,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-rule-3",
    title: "Berpakaian sopan dan syar'i",
    body: "Gunakan pakaian rapi serta menutup aurat selama berada di lingkungan pondok pesantren.",
    sort_order: 2,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-rule-4",
    title: "Menempati area sesuai ketentuan",
    body: "Peserta ikhwan dan akhwat menempati ruang kajian serta jalur akses yang telah dipisahkan panitia.",
    sort_order: 3,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-rule-5",
    title: "Menjaga kebersihan area pondok",
    body: "Buang sampah pada tempatnya dan turut merawat fasilitas bersama yang disediakan panitia.",
    sort_order: 4,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
];

export const FALLBACK_EVENT_NOTES: EventNote[] = [
  {
    id: "fallback-note-1",
    title: "Konfirmasi ulang sebelum berangkat",
    body: "Pastikan Anda sudah menghubungi panitia setelah mendaftar agar data konsumsi dan penginapan terkoordinasi.",
    sort_order: 0,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-note-2",
    title: "Jaga barang bawaan pribadi",
    body: "Simpan barang berharga dengan aman selama mengikuti rangkaian sesi kajian di lokasi.",
    sort_order: 1,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
  {
    id: "fallback-note-3",
    title: "Perubahan jadwal akan diumumkan",
    body: "Apabila terdapat penyesuaian teknis, panitia akan segera menginformasikan melalui kanal resmi.",
    sort_order: 2,
    is_active: true,
    created_at: EPOCH,
    updated_at: EPOCH,
  },
];

export const FALLBACK_EVENT_INFO: EventInfoPayload = {
  rules: FALLBACK_EVENT_RULES,
  notes: FALLBACK_EVENT_NOTES,
  broadcast: FALLBACK_EVENT_BROADCAST,
};

export async function getEventInfo(): Promise<EventInfoPayload> {
  try {
    const [rulesRes, notesRes, broadcastRes] = await Promise.all([
      supabaseAdmin
        .from("event_rules")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("event_notes")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabaseAdmin
        .from("event_broadcast")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const rules =
      rulesRes.error || !rulesRes.data
        ? FALLBACK_EVENT_RULES
        : z.array(eventRuleRecordSchema).parse(rulesRes.data);

    const notes =
      notesRes.error || !notesRes.data
        ? FALLBACK_EVENT_NOTES
        : z.array(eventNoteRecordSchema).parse(notesRes.data);

    const broadcast =
      broadcastRes.error || !broadcastRes.data
        ? FALLBACK_EVENT_BROADCAST
        : eventBroadcastRecordSchema.parse(broadcastRes.data);

    return { rules, notes, broadcast };
  } catch {
    return FALLBACK_EVENT_INFO;
  }
}

export async function getAllEventInfoForAdmin(): Promise<EventInfoPayload> {
  const [rulesRes, notesRes, broadcastRes] = await Promise.all([
    supabaseAdmin
      .from("event_rules")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabaseAdmin
      .from("event_notes")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabaseAdmin
      .from("event_broadcast")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (rulesRes.error) throw rulesRes.error;
  if (notesRes.error) throw notesRes.error;
  if (broadcastRes.error) throw broadcastRes.error;

  const rules = z.array(eventRuleRecordSchema).parse(rulesRes.data ?? []);
  const notes = z.array(eventNoteRecordSchema).parse(notesRes.data ?? []);
  const broadcast = broadcastRes.data
    ? eventBroadcastRecordSchema.parse(broadcastRes.data)
    : FALLBACK_EVENT_BROADCAST;

  return { rules, notes, broadcast };
}
