import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import { reorderEventItemsSchema } from "@/lib/validations";
import { eventRuleRecordSchema } from "@/lib/event-info";
import type { ApiError, ApiSuccess } from "@/types/api";
import type { EventRule } from "@/types/event-info";

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    const body: ApiError = { success: false, message: "Sesi habis atau tidak sah" };
    return NextResponse.json(body, { status: 401 });
  }

  try {
    const parsed = reorderEventItemsSchema.safeParse(await request.json());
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

    const { data: rows, error: rpcError } = await supabaseAdmin.rpc("reorder_event_rules", {
      p_ids: parsed.data.ids,
    });

    if (rpcError) {
      const body: ApiError = { success: false, message: "Urutan tata tertib tidak valid" };
      return NextResponse.json(body, { status: 400 });
    }

    const data: EventRule[] = z.array(eventRuleRecordSchema).parse(rows);
    const res: ApiSuccess<EventRule[]> = {
      success: true,
      message: "Urutan tata tertib berhasil disimpan",
      data,
    };
    return NextResponse.json(res);
  } catch {
    const body: ApiError = { success: false, message: "Terjadi kesalahan sistem" };
    return NextResponse.json(body, { status: 500 });
  }
}
