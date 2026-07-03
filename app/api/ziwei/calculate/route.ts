import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateZiwei } from "@/lib/ziwei-engine";

const InputSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式 YYYY-MM-DD"),
  hour: z.number().int().min(0).max(23),
  gender: z.enum(["male", "female"]),
  calendarType: z.enum(["solar", "lunar"]).default("solar"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = InputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "输入参数无效", details: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    // 真实排盘（基于 iztro）
    const chart = calculateZiwei(parsed.data);

    return NextResponse.json(chart);
  } catch (err) {
    console.error("[api/ziwei/calculate]", err);
    return NextResponse.json(
      { error: "排盘失败，请检查输入是否合法后重试" },
      { status: 500 },
    );
  }
}