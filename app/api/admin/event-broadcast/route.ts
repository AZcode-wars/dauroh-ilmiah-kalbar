import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { updateEventBroadcastSchema } from "@/lib/validations";
import { eventBroadcastRecordSchema } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventBroadcast } from "@/types/event-info";

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const parsed = updateEventBroadcastSchema.safeParse(await request.json());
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

    const { data: existing } = await supabaseAdmin
      .from("event_broadcast")
      .select("id")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const payload = {
      ...parsed.data,
      updated_at: new Date().toISOString(),
    };

    const result = existing
      ? await supabaseAdmin
          .from("event_broadcast")
          .update(payload)
          .eq("id", existing.id)
          .select("*")
          .single()
      : await supabaseAdmin
          .from("event_broadcast")
          .insert(payload)
          .select("*")
          .single();

    if (result.error) throw result.error;

    const data: EventBroadcast = eventBroadcastRecordSchema.parse(result.data);
    const res: ApiSuccess<EventBroadcast> = {
      success: true,
      message: "Info siaran kajian berhasil disimpan",
      data,
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
