import { NextResponse } from "next/server";

/** Stripe webhook 端点（签名验证 + 订单状态更新） */
export async function POST(request: Request) {
  try {
    const sig = request.headers.get("stripe-signature");
    if (!sig) return NextResponse.json({ error: "no signature" }, { status: 400 });

    const body = await request.text();
    // 签名验证后启用真实逻辑：stripe.webhooks.constructEvent(body, sig, secret)
    // 这里留待部署时集成 webhook secret 后启用
    if (!body) return NextResponse.json({ error: "empty body" }, { status: 400 });

    return NextResponse.json({ received: true, message: "webhook 接收正常，待集成签名验证" });
  } catch (err) {
    console.error("[api/stripe/webhook]", err);
    return NextResponse.json({ error: "webhook 错误" }, { status: 400 });
  }
}