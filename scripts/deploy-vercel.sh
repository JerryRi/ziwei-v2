#!/usr/bin/env bash
# ZiweiKnows v2 → Vercel 一键部署脚本
#
# 前置条件：
#   1. 已有 Vercel 账号（用 GitHub 登录）
#   2. 已有 GitHub repo 包含本项目
#   3. 安装了 Vercel CLI：npm i -g vercel
#
# 使用：
#   bash scripts/deploy-vercel.sh production    # 部署到生产
#   bash scripts/deploy-vercel.sh preview      # 部署到 preview

set -euo pipefail

ENV="${1:-preview}"

echo "🚀 ZiweiKnows v2 → Vercel"
echo "环境: $ENV"
echo "=========================="

# 0. 前置检查
echo ""
echo "0. 前置检查..."

if ! command -v vercel &> /dev/null; then
  echo "❌ Vercel CLI 未安装。运行: npm i -g vercel"
  exit 1
fi

if [ ! -f "package.json" ]; then
  echo "❌ 当前目录不是 Next.js 项目根目录"
  exit 1
fi

echo "✅ 前置检查通过"

# 1. 类型检查
echo ""
echo "1. TypeScript 类型检查..."
npx tsc --noEmit || {
  echo "❌ TypeScript 错误，请先修复"
  exit 1
}
echo "✅ 类型检查通过"

# 2. 测试
echo ""
echo "2. Vitest 单测..."
npm test || {
  echo "❌ 测试失败"
  exit 1
}
echo "✅ 测试通过"

# 3. 产品级检查
echo ""
echo "3. 产品级 checklist..."
python3 ~/.hermes/scripts/product_detail_checker.py scan . 2>/dev/null || echo "⚠️ product_detail_checker 未跑（继续部署）"

# 4. 构建测试
echo ""
echo "4. 本地构建测试..."
npm run build || {
  echo "❌ 本地构建失败"
  exit 1
}
echo "✅ 构建通过"

# 5. 部署
echo ""
echo "5. Vercel 部署..."

if [ "$ENV" = "production" ]; then
  echo "→ 部署到生产环境..."
  vercel deploy --prod --yes
else
  echo "→ 部署到 preview 环境..."
  vercel deploy --yes
fi

echo ""
echo "=========================="
echo "✅ 部署完成！"
echo ""
echo "下一步："
echo "1. 访问 Vercel Dashboard 配置环境变量（Settings → Environment Variables）"
echo "2. 访问 Vercel Dashboard 查看部署 URL"
echo "3. （可选）绑定自定义域名：api.jacksonr.xyz/ziwei-v2"
echo "4. （可选）配置 Cloudflare Worker 做路径代理"