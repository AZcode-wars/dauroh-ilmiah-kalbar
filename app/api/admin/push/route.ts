import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deletePushSubscription,
  getPushSubscriptionCount,
  isPushConfigured,
  upsertPushSubscription,
  type PushStatus,
} from "@/lib/push";
import { pushSubscriptionSchema } from "@/lib/validations";
import type { ApiError, ApiSuccess } from "@/types/api";

// Status notifikasi admin: apakah VAPID sudah dikonfigurasi dan jumlah perangkat terdaftar
export async function GET() {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const subscriptionCount = await getPushSubscriptionCount();
    const res: ApiSuccess<PushStatus> = {
      success: true,
      message: "Status notifikasi berhasil diambil",
      data: {
        configured: isPushConfigured(),
        subscriptionCount,
      },
    };
    return NextResponse.json(res);
  } catch (error: unknown) {
    console.error("Gagal mengambil status notifikasi:", error);
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}

// Menyimpan/memperbarui langganan Web Push perangkat admin
export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const parsed = pushSubscriptionSchema.safeParse(await request.json());

    if (!parsed.success) {
      const body: ApiError = {
        success: false,
        message: "Data tidak valid",
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.map(String),
          message: issue.message,
        })),
      };
      return NextResponse.json(body, { status: 400 });
    }

    await upsertPushSubscription(
      parsed.data,
      request.headers.get("user-agent")
    );

    const res: ApiSuccess<null> = {
      success: true,
      message: "Notifikasi berhasil diaktifkan",
      data: null,
    };
    return NextResponse.json(res);
  } catch (error: unknown) {
    console.error("Gagal menyimpan langganan notifikasi:", error);
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}

// Menghapus langganan Web Push saat admin menonaktifkan notifikasi di perangkat
export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      endpoint?: unknown;
    } | null;
    const endpoint =
      typeof body?.endpoint === "string" ? body.endpoint.trim() : "";

    if (!endpoint) {
      const res: ApiError = {
        success: false,
        message: "Endpoint notifikasi wajib diisi",
      };
      return NextResponse.json(res, { status: 400 });
    }

    await deletePushSubscription(endpoint);

    const res: ApiSuccess<null> = {
      success: true,
      message: "Notifikasi berhasil dinonaktifkan",
      data: null,
    };
    return NextResponse.json(res);
  } catch (error: unknown) {
    console.error("Gagal menghapus langganan notifikasi:", error);
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
