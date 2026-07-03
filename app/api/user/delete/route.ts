import { NextResponse } from "next/server";

/**
 * GDPR / 个保法要求：用户有权删除账号和所有数据。
 */
export async function POST() {
  // 真实实现：
  // 1. 验证用户身份（Clerk session）
  // 2. 删除 Supabase 中所有相关记录
  // 3. 删除 Clerk 账号
  // 4. 记录删除日志（保留 30 天可恢复）

  return NextResponse.json({
    status: "DEVELOPMENT",
    message: "账号删除功能开发中，部署 Clerk + Supabase 后可正式启用",
    action_required: ["集成 Clerk webhook", "集成 Supabase cascade delete", "实现 30 天可恢复机制"],
  });
}