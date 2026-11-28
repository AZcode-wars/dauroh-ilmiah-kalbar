import { supabaseAdmin } from "./supabase/server";
import type { Settings } from "@/types/settings";

export const FALLBACK_SETTINGS: Settings = {
  id: "fallback-settings",
  registration_open_at: "2026-08-01T00:00:00.000Z",
  registration_close_at: "2026-08-18T17:00:00.000Z",
  contact_person_wa: "081234567890",
  event_start_at: "2026-08-21T07:00:00+07:00",
  event_date_label: "21–23 Agustus 2026",
  event_location_label: "Sintang-Manis Raya",
  event_theme: "Transaksi Syariah Tanpa Riba di Era Digital",
  event_speaker: "Al-Ustadz Qomar Z.A, Lc.",
  updated_at: new Date(0).toISOString(),
};

export async function getSettings(): Promise<Settings> {
  try {
    const { data, error } = await supabaseAdmin
      .from("settings")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) {
      // Fallback mencegah halaman publik crash jika settings belum di-seed.
      return FALLBACK_SETTINGS;
    }

    return data;
  } catch {
    return FALLBACK_SETTINGS;
  }
}