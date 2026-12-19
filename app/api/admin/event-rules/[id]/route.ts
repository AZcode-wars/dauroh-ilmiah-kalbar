import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { updateEventTextItemSchema } from "@/lib/validations";
import { eventRuleRecordSchema } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventRule } from "@/types/event-info";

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
      .from("event_rules")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      const res: ApiError = { success: false, message: "Tata tertib tidak ditemukan" };
      return NextResponse.json(res, { status: 404 });
    }

    const rule: EventRule = eventRuleRecordSchema.parse(data);
    const res: ApiSuccess<EventRule> = {
      success: true,
      message: "Tata tertib berhasil diperbarui",
      data: rule,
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
    const { error } = await supabaseAdmin.from("event_rules").delete().eq("id", id);
    if (error) throw error;

    const res: ApiSuccess<{ id: string }> = {
      success: true,
      message: "Tata tertib berhasil dihapus",
      data: { id },
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
