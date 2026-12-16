import { NextResponse } from "next/server";
import { getPesertaByWa, updatePesertaKonfirmasi } from "@/lib/peserta";
import { konfirmasiPesertaSchema } from "@/lib/validations";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { Peserta } from "@/types/peserta";

// Cek data pendaftaran peserta berdasarkan nomor WhatsApp
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const nomorWa = searchParams.get("nomor_wa")?.trim() ?? "";

    if (!/^(08|628)[0-9]{8,13}$/.test(nomorWa)) {
      const response: ApiError = {
        success: false,
        message: "Format nomor WhatsApp tidak valid",
      };
      return NextResponse.json(response, { status: 400 });
    }

    const peserta = await getPesertaByWa(nomorWa);

    if (!peserta) {
      const response: ApiError = {
        success: false,
        message: "Data pendaftaran tidak ditemukan",
      };
      return NextResponse.json(response, { status: 404 });
    }

    const response: ApiSuccess<Peserta> = {
      success: true,
      message: "Data pendaftaran ditemukan",
      data: peserta,
    };
    return NextResponse.json(response, { status: 200 });
  } catch {
    const response: ApiError = {
      success: false,
      message: "Terjadi kesalahan sistem",
    };
    return NextResponse.json(response, { status: 500 });
  }
}

// Konfirmasi keberangkatan, batalkan, atau update data rombongan
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const parsed = konfirmasiPesertaSchema.safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.issues.map((issue) => ({
        path: issue.path.map(String),
        message: issue.message,
      }));
      const response: ApiError = {
        success: false,
        message: "Data tidak valid",
        errors,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const { nomor_wa, action, ...fields } = parsed.data;
    const existing = await getPesertaByWa(nomor_wa);

    if (!existing) {
      const response: ApiError = {
        success: false,
        message: "Data pendaftaran tidak ditemukan",
      };
      return NextResponse.json(response, { status: 404 });
    }

    const now = new Date().toISOString();

    if (action === "cancel") {
      const updated = await updatePesertaKonfirmasi(existing.id, {
        status_konfirmasi: "cancelled",
        konfirmasi_at: now,
      });

      const response: ApiSuccess<Peserta> = {
        success: true,
        message: "Keberangkatan berhasil dibatalkan",
        data: updated,
      };
      return NextResponse.json(response, { status: 200 });
    }

    // Untuk action "confirm" atau "update", simpan perubahan field (jika ada) dan set confirmed
    const updates: Partial<Peserta> = {
      status_konfirmasi: "confirmed",
      konfirmasi_at: now,
      ...Object.fromEntries(
        Object.entries(fields).filter(([, value]) => value !== undefined)
      ),
    };

    const updated = await updatePesertaKonfirmasi(existing.id, updates);

    const response: ApiSuccess<Peserta> = {
      success: true,
      message:
        action === "update"
          ? "Data rombongan berhasil diperbarui dan terkonfirmasi"
          : "Keberangkatan berhasil dikonfirmasi",
      data: updated,
    };
    return NextResponse.json(response, { status: 200 });
  } catch {
    const response: ApiError = {
      success: false,
      message: "Terjadi kesalahan sistem",
    };
    return NextResponse.json(response, { status: 500 });
  }
}
