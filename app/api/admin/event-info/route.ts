import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAllEventInfoForAdmin } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventInfoPayload } from "@/types/event-info";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const data = await getAllEventInfoForAdmin();
    const res: ApiSuccess<EventInfoPayload> = {
      success: true,
      message: "Data informasi berhasil dimuat",
      data,
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = {
      success: false,
      message: "Gagal memuat data informasi dari database",
    };
    return NextResponse.json(body, { status: 500 });
  }
}
