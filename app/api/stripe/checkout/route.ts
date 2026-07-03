import { NextResponse } from "next/server";
import { z } from "zod";
import { createCheckoutSession } from "@/lib/stripe";

const InputSchema = z.object({
  userId: z.string(),
  depth: z.enum(["brief", "standard", "deep"]),
  successUrl: z.string(),
  cancelUrl: z.string(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = InputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "参数缺失", details: parsed.error.flatten().fieldErrors }, { status: 400 });
    }

    const session = await createCheckoutSession({
      userId: parsed.data.userId,
      depth: parsed.data.depth,
      successUrl: parsed.data.successUrl,
      cancelUrl: parsed.data.cancelUrl,
    });

    return NextResponse.json(session);
  } catch (err) {
    console.error("[api/stripe/checkout]", err);
    return NextResponse.json({ error: "支付创建失败，请重试" }, { status: 500 });
  }
}