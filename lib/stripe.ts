/**
 * Stripe 集成（Freemium 模型）
 *
 * 价格档：
 *   • 标准解读 ¥9.9
 *   • 深度解读 ¥29.9
 *
 * 流程：
 *   1. 用户点支付 → 前端调 /api/stripe/checkout
 *   2. 后端创建 Checkout Session → 返回 URL
 *   3. 前端跳转 → Stripe 托管支付
 *   4. Webhook 回调 /api/stripe/webhook → 标记已支付
 *   5. 解锁对应深度解读
 */

import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || "";

export const stripe = stripeSecretKey
  ? new Stripe(stripeSecretKey, { apiVersion: "2024-06-20" })
  : null;

export const PRICING = {
  brief: { amount: 0, currency: "cny", name: "简洁解读" },
  standard: { amount: 990, currency: "cny", name: "标准解读" },
  deep: { amount: 2990, currency: "cny", name: "深度解读" },
} as const;

export type Depth = keyof typeof PRICING;

export async function createCheckoutSession(opts: {
  userId: string;
  depth: Depth;
  successUrl: string;
  cancelUrl: string;
}) {
  if (!stripe) throw new Error("Stripe 未配置");

  const price = PRICING[opts.depth];
  if (price.amount === 0) {
    return { free: true, url: opts.successUrl };
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card", "alipay", "wechat_pay"],
    line_items: [
      {
        price_data: {
          currency: price.currency,
          product_data: { name: `紫微解读 - ${price.name}` },
          unit_amount: price.amount,
        },
        quantity: 1,
      },
    ],
    metadata: { userId: opts.userId, depth: opts.depth },
    success_url: opts.successUrl,
    cancel_url: opts.cancelUrl,
  });

  return { free: false, url: session.url, sessionId: session.id };
}