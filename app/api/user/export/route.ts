import { NextResponse } from "next/server";

/**
 * GDPR / 个保法要求：用户有权导出自己所有数据。
 * 输出 JSON 文件供下载。
 */
export async function GET() {
  // 真实实现：从 Supabase 查询该用户所有 ziwei_charts / interpretations / payment_orders
  // 这里先返回 mock，待 Supabase 集成后替换
  const exportData = {
    exported_at: new Date().toISOString(),
    user_id: "mock-user-id",
    note: "数据导出功能开发中，部署 Supabase 后可正式启用",
    charts: [],
    interpretations: [],
    payment_orders: [],
  };

  return NextResponse.json(exportData, {
    headers: {
      "Content-Disposition": `attachment; filename="ziwei-data-export-${Date.now()}.json"`,
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}