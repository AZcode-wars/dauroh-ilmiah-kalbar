"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell, BellOff, BellRing, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
const SERVICE_WORKER_URL = "/sw.js";

type PushUiState =
  | "loading"
  | "unsupported"
  | "denied"
  | "subscribed"
  | "unsubscribed";

type BusyAction = "enable" | "disable" | "test" | null;

type PushStatusResponse = {
  success: boolean;
  data?: { configured: boolean; subscriptionCount: number };
  message?: string;
};

type ApiMessageResponse = {
  success?: boolean;
  message?: string;
};

const BADGE_STYLE: Record<PushUiState, { label: string; className: string }> = {
  loading: {
    label: "Memeriksa...",
    className: "border-border bg-muted text-muted-foreground",
  },
  unsupported: {
    label: "Tidak Didukung",
    className: "border-border bg-muted text-muted-foreground",
  },
  denied: {
    label: "Izin Diblokir",
    className: "border-red-200 bg-red-50 text-red-700",
  },
  subscribed: {
    label: "Aktif di Perangkat Ini",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  unsubscribed: {
    label: "Belum Aktif",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  const rawData = atob(base64);
  const outputArray = new Uint8Array(new ArrayBuffer(rawData.length));

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function isPushSupported(): boolean {
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export default function PushNotificationToggle() {
  const [uiState, setUiState] = useState<PushUiState>("loading");
  const [configured, setConfigured] = useState(true);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState<BusyAction>(null);

  const refreshStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/push", { cache: "no-store" });
      if (!res.ok) return;
      const body = (await res.json()) as PushStatusResponse;
      if (body.data) {
        setConfigured(body.data.configured);
        setCount(body.data.subscriptionCount);
      }
    } catch {
      // Status gagal dimuat; tombol tetap bisa dipakai
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (!isPushSupported()) {
        if (active) setUiState("unsupported");
        return;
      }

      await refreshStatus();
      if (!active) return;

      if (Notification.permission === "denied") {
        setUiState("denied");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager.getSubscription();
        if (!active) return;

        if (subscription) {
          setUiState("subscribed");
          // Sinkronkan ulang langganan ke server agar tetap tersimpan
          fetch("/api/admin/push", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(subscription.toJSON()),
          }).catch(() => {});
        } else {
          setUiState("unsubscribed");
        }
      } catch {
        if (active) setUiState("unsubscribed");
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [refreshStatus]);

  async function handleEnable() {
    if (!VAPID_PUBLIC_KEY) {
      toast.error("VAPID public key belum dikonfigurasi di aplikasi");
      return;
    }

    setBusy("enable");
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setUiState(permission === "denied" ? "denied" : "unsubscribed");
        toast.error(
          permission === "denied"
            ? "Izin notifikasi ditolak"
            : "Izin notifikasi belum diberikan"
        );
        return;
      }

      const registration = await navigator.serviceWorker.register(
        SERVICE_WORKER_URL,
        { scope: "/" }
      );
      await navigator.serviceWorker.ready;

      const existing = await registration.pushManager.getSubscription();
      if (existing) await existing.unsubscribe();

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });

      const res = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });

      if (!res.ok) {
        await subscription.unsubscribe();
        const err = (await res.json().catch(() => null)) as ApiMessageResponse | null;
        throw new Error(err?.message || "Gagal menyimpan langganan notifikasi");
      }

      setUiState("subscribed");
      await refreshStatus();
      toast.success("Notifikasi aktif di perangkat ini");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal mengaktifkan notifikasi";
      toast.error(message);
    } finally {
      setBusy(null);
    }
  }

  async function handleDisable() {
    setBusy("disable");
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      const subscription = await registration?.pushManager.getSubscription();

      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await fetch("/api/admin/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint }),
        }).catch(() => {});
      }

      setUiState("unsubscribed");
      await refreshStatus();
      toast.success("Notifikasi dinonaktifkan di perangkat ini");
    } catch {
      toast.error("Gagal menonaktifkan notifikasi");
    } finally {
      setBusy(null);
    }
  }

  async function handleTest() {
    setBusy("test");
    try {
      const res = await fetch("/api/admin/push/test", { method: "POST" });
      const body = (await res.json().catch(() => null)) as ApiMessageResponse | null;

      if (!res.ok || !body?.success) {
        toast.error(body?.message || "Gagal mengirim notifikasi tes");
        return;
      }

      toast.success(body.message || "Notifikasi tes terkirim");
    } catch {
      toast.error("Gagal mengirim notifikasi tes");
    } finally {
      setBusy(null);
    }
  }

  const badge = BADGE_STYLE[uiState];
  const isLoading = uiState === "loading";
  const isSupported = uiState !== "unsupported" && !isLoading;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-royal/10 text-brand-royal">
            <BellRing className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-serif text-lg font-semibold text-brand-navy">
              Notifikasi Aktivitas Peserta
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Terima notifikasi Web Push di perangkat ini setiap kali ada
              peserta baru mendaftar, mengonfirmasi atau mengubah data, atau
              membatalkan keberangkatan, meskipun dashboard sedang tidak
              terbuka.
            </p>
          </div>
        </div>
        <span
          aria-live="polite"
          className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${badge.className}`}
        >
          <span className="h-2 w-2 rounded-full bg-current" />
          {badge.label}
        </span>
      </div>

      <div className="space-y-3 border-t border-border bg-muted/20 px-6 py-4">
        {isLoading && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Memeriksa status notifikasi di perangkat ini...
          </p>
        )}

        {uiState === "unsupported" && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Browser ini tidak mendukung Web Push. Gunakan Chrome, Edge,
            Firefox, atau Safari terbaru. Di iPhone/iPad, tambahkan situs ini
            ke Home Screen terlebih dahulu, lalu buka dari ikon tersebut.
          </p>
        )}

        {isSupported && !configured && (
          <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Notifikasi belum dikonfigurasi di server (VAPID key belum diatur).
          </p>
        )}

        {uiState === "denied" && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Izin notifikasi diblokir. Aktifkan izin notifikasi untuk situs ini
            melalui pengaturan situs di browser, lalu muat ulang halaman ini.
          </p>
        )}

        {uiState === "subscribed" && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Perangkat ini akan menerima notifikasi aktivitas peserta.
          </p>
        )}

        {uiState === "unsubscribed" && (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Klik <span className="font-medium text-brand-navy">Aktifkan Notifikasi</span>{" "}
            lalu izinkan notifikasi untuk perangkat ini.
          </p>
        )}

        {isSupported && (
          <p className="text-xs text-muted-foreground">
            {count > 0
              ? `Terdaftar di ${count} perangkat admin.`
              : "Belum ada perangkat admin yang terdaftar."}{" "}
            Notifikasi perlu diaktifkan di tiap perangkat yang digunakan.
          </p>
        )}

        {isSupported && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {uiState === "subscribed" ? (
              <Button
                type="button"
                variant="outline"
                onClick={handleDisable}
                disabled={busy !== null}
                className="gap-2"
              >
                {busy === "disable" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BellOff className="h-4 w-4" />
                )}
                Nonaktifkan
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleEnable}
                disabled={
                  busy !== null || !configured || uiState === "denied"
                }
                className="gap-2 bg-brand-royal text-white hover:bg-brand-ocean"
              >
                {busy === "enable" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Bell className="h-4 w-4" />
                )}
                Aktifkan Notifikasi
              </Button>
            )}

            {count > 0 && (
              <Button
                type="button"
                variant="outline"
                onClick={handleTest}
                disabled={busy !== null}
                className="gap-2"
              >
                {busy === "test" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Kirim Notifikasi Tes
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
