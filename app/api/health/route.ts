import { NextResponse } from "next/server";

/** 健康检查 + 部署验证端点 */
export async function GET() {
  return NextResponse.json({
    status: "healthy",
    service: "ziwei-v2",
    version: "18.0.0",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}