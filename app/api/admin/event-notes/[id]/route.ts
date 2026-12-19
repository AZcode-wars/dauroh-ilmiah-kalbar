import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { updateEventTextItemSchema } from "@/lib/validations";
import { eventNoteRecordSchema } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventNote } from "@/types/event-info";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const parsed = updateEventTextItemSchema.safeParse(await request.json());
    if (!parsed.success) {
      const res: ApiError = {
        success: false,
        message: "Data tidak valid",
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.map(String),
          message: issue.message,
        })),
      };
      return NextResponse.json(res, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("event_notes")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      const res: ApiError = { success: false, message: "Catatan panitia tidak ditemukan" };
      return NextResponse.json(res, { status: 404 });
    }

    const note: EventNote = eventNoteRecordSchema.parse(data);
    const res: ApiSuccess<EventNote> = {
      success: true,
      message: "Catatan panitia berhasil diperbarui",
      data: note,
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const { error } = await supabaseAdmin.from("event_notes").delete().eq("id", id);
    if (error) throw error;

    const res: ApiSuccess<{ id: string }> = {
      success: true,
      message: "Catatan panitia berhasil dihapus",
      data: { id },
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
