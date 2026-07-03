import { NextResponse } from "next/server";
import { z } from "zod";
import { interpretChart, type InterpretationDepth } from "@/lib/ai-interpreter";
import type { ZiweiChart } from "@/lib/ziwei-engine";

const InputSchema = z.object({
  chart: z.any(), // 已计算好的 ZiweiChart
  depth: z.enum(["brief", "standard", "deep"]).default("standard"),
  focus: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = InputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数无效", details: parsed.error.flatten() }, { status: 400 });
    }

    const stream = await interpretChart({
      ziwei: parsed.data.chart as ZiweiChart,
      depth: parsed.data.depth as InterpretationDepth,
      focus: parsed.data.focus,
    });

    return new Response(stream as ReadableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("[api/ziwei/interpret]", err);
    return NextResponse.json({ error: "解读服务暂时不可用，请重试" }, { status: 500 });
  }
}