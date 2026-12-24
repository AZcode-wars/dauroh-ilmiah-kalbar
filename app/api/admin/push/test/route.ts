import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { sendPushToAll, type PushSendResult } from "@/lib/push";
import type { ApiError, ApiSuccess } from "@/types/api";

// Mengirim notifikasi uji ke seluruh perangkat admin yang berlangganan
export async function POST() {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const result = await sendPushToAll({
      title: "Notifikasi tes",
      body: "Notifikasi admin Dauroh Ilmiah Kalbar berhasil dikirim.",
      url: "/admin/dashboard",
      tag: "notifikasi-tes",
    });

    if (result.total === 0) {
      const body: ApiError = {
        success: false,
        message: "Belum ada perangkat admin yang berlangganan notifikasi",
      };
      return NextResponse.json(body, { status: 400 });
    }

    const res: ApiSuccess<PushSendResult> = {
      success: true,
      message: `Notifikasi tes terkirim ke ${result.sent} dari ${result.total} perangkat`,
      data: result,
    };
    return NextResponse.json(res);
  } catch (error: unknown) {
    console.error("Gagal mengirim notifikasi tes:", error);
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
