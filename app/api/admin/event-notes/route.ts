import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { createEventTextItemSchema } from "@/lib/validations";
import { eventNoteRecordSchema } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventNote } from "@/types/event-info";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const parsed = createEventTextItemSchema.safeParse(await request.json());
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

    const { data: lastRow } = await supabaseAdmin
      .from("event_notes")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextOrder = lastRow ? lastRow.sort_order + 1 : 0;

    const { data, error } = await supabaseAdmin
      .from("event_notes")
      .insert({
        title: parsed.data.title,
        body: parsed.data.body,
        is_active: parsed.data.is_active,
        sort_order: nextOrder,
      })
      .select("*")
      .single();

    if (error) throw error;

    const note: EventNote = eventNoteRecordSchema.parse(data);
    const res: ApiSuccess<EventNote> = {
      success: true,
      message: "Catatan panitia berhasil ditambahkan",
      data: note,
    };
    return NextResponse.json(res, { status: 201 });
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
