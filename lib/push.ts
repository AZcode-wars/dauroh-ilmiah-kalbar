import {
  buildPushPayload,
  type PushMessage,
  type PushSubscription,
  type VapidKeys,
} from "@block65/webcrypto-web-push";
import { supabaseAdmin } from "@/lib/supabase/server";
import type { Peserta, StatusKonfirmasi } from "@/types/peserta";
import type { PushSubscriptionInput } from "@/lib/validations";
import {
  formatPesertaChangesSummary,
  formatPesertaRegistrationSummary,
  formatStatusLabel,
  type PesertaChange,
} from "@/lib/peserta-changes";

export type PushNotificationPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
};

export type PushStatus = {
  configured: boolean;
  subscriptionCount: number;
};

export type PushSendResult = {
  total: number;
  sent: number;
  failed: number;
};

type PushSubscriptionRow = {
  endpoint: string;
  p256dh: string;
  auth: string;
};

function getVapidKeys(): VapidKeys | null {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) return null;

  return { publicKey, privateKey, subject };
}

export function isPushConfigured(): boolean {
  return getVapidKeys() !== null;
}

export async function upsertPushSubscription(
  input: PushSubscriptionInput,
  userAgent: string | null
): Promise<void> {
  const { error } = await supabaseAdmin.from("push_subscriptions").upsert(
    {
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      user_agent: userAgent,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: "endpoint" }
  );

  if (error) throw error;
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint);

  if (error) throw error;
}

export async function getPushSubscriptionCount(): Promise<number> {
  const { count, error } = await supabaseAdmin
    .from("push_subscriptions")
    .select("id", { count: "exact" });

  if (error) throw error;
  return count ?? 0;
}

async function sendToSubscription(
  row: PushSubscriptionRow,
  message: PushMessage,
  vapid: VapidKeys
): Promise<Response> {
  const subscription: PushSubscription = {
    endpoint: row.endpoint,
    expirationTime: null,
    keys: { p256dh: row.p256dh, auth: row.auth },
  };

  const request = await buildPushPayload(message, subscription, vapid);

  return fetch(row.endpoint, {
    method: request.method.toUpperCase(),
    headers: request.headers,
    body: request.body,
  });
}

// Mengirim notifikasi ke seluruh perangkat admin yang berlangganan.
// Subscription yang sudah kedaluwarsa (404/410) dibersihkan otomatis.
export async function sendPushToAll(
  payload: PushNotificationPayload
): Promise<PushSendResult> {
  const vapid = getVapidKeys();
  if (!vapid) {
    console.warn("Web Push belum dikonfigurasi: VAPID env belum lengkap");
    return { total: 0, sent: 0, failed: 0 };
  }

  const { data, error } = await supabaseAdmin
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth");

  if (error) throw error;

  const rows = (data ?? []) as PushSubscriptionRow[];
  if (rows.length === 0) return { total: 0, sent: 0, failed: 0 };

  const message: PushMessage = {
    data: JSON.stringify(payload),
    options: { ttl: 86400, urgency: "high" },
  };

  let sent = 0;
  let failed = 0;
  const staleEndpoints: string[] = [];

  await Promise.all(
    rows.map(async (row) => {
      try {
        const res = await sendToSubscription(row, message, vapid);
        if (res.ok) {
          sent += 1;
          return;
        }

        failed += 1;
        if (res.status === 404 || res.status === 410) {
          staleEndpoints.push(row.endpoint);
        } else {
          console.error(`Gagal mengirim web push (${res.status}) ke ${row.endpoint}`);
        }
      } catch (err) {
        failed += 1;
        console.error("Gagal mengirim web push:", err);
      }
    })
  );

  if (staleEndpoints.length > 0) {
    const { error: cleanupError } = await supabaseAdmin
      .from("push_subscriptions")
      .delete()
      .in("endpoint", staleEndpoints);

    if (cleanupError) {
      console.error("Gagal membersihkan subscription kadaluarsa:", cleanupError);
    }
  }

  return { total: rows.length, sent, failed };
}

// Notifikasi khusus pendaftar baru. Tidak pernah melempar error agar
// kegagalan push tidak membatalkan proses pendaftaran.
export async function sendNewRegistrationPush(peserta: Peserta): Promise<void> {
  try {
    const jenisKelamin = peserta.jenis_kelamin === "akhwat" ? "Akhwat" : "Ikhwan";
    const summary = formatPesertaRegistrationSummary(peserta);
    const body = [
      `${peserta.nama} • ${peserta.asal} • ${jenisKelamin}`,
      summary,
    ]
      .filter(Boolean)
      .join("\n");

    await sendPushToAll({
      title: "Pendaftar baru",
      body,
      url: "/admin/dashboard",
      tag: `pendaftar-baru-${peserta.id}`,
    });
  } catch (error) {
    console.error("Gagal mengirim notifikasi pendaftar baru:", error);
  }
}

export type PesertaPushAction = "confirm" | "update" | "cancel";

type PesertaActionPushInput = {
  peserta: Peserta;
  action: PesertaPushAction;
  changes?: PesertaChange[];
  previousStatus?: StatusKonfirmasi;
};

// Notifikasi aktivitas peserta (konfirmasi, update data, pembatalan).
// Tidak pernah melempar error agar kegagalan push tidak membatalkan proses simpan.
export async function sendPesertaActionPush({
  peserta,
  action,
  changes = [],
  previousStatus,
}: PesertaActionPushInput): Promise<void> {
  try {
    let title: string;
    let actionLine: string;
    let tag: string;

    if (action === "cancel") {
      title = "Keberangkatan Dibatalkan";
      actionLine = previousStatus
        ? `Membatalkan keberangkatan (sebelumnya ${formatStatusLabel(previousStatus).toLowerCase()})`
        : "Membatalkan keberangkatan";
      tag = `peserta-${peserta.id}-batal`;
    } else if (action === "update") {
      title = "Data Peserta Diperbarui";
      actionLine = "Memperbarui data";
      tag = `peserta-${peserta.id}-update-${Date.now()}`;
    } else if (changes.length > 0) {
      title = "Konfirmasi & Update Data";
      actionLine = "Mengonfirmasi keberangkatan";
      tag = `peserta-${peserta.id}-konfirmasi`;
    } else {
      title = "Konfirmasi Keberangkatan";
      actionLine = "Mengonfirmasi keberangkatan";
      tag = `peserta-${peserta.id}-konfirmasi`;
    }

    const summary = formatPesertaChangesSummary(changes);
    const body = [
      `${peserta.nama} • ${peserta.asal}`,
      actionLine,
      summary,
    ]
      .filter(Boolean)
      .join("\n");

    await sendPushToAll({
      title,
      body,
      url: "/admin/dashboard",
      tag,
    });
  } catch (error) {
    console.error("Gagal mengirim notifikasi aktivitas peserta:", error);
  }
}
