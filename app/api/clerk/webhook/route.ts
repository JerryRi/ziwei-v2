import { NextResponse } from "next/server";

/** Clerk Webhook（部署后启用，处理 user.deleted / user.updated） */
export async function POST() {
  // TODO: 验证 Svix 签名 + 处理 user.deleted / user.updated
  return NextResponse.json({ status: "DEVELOPMENT" });
}