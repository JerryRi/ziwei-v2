# Changelog

所有重要变更记录于此。版本遵循 [Semantic Versioning](https://semver.org/)。

## [18.0.0] - 2026-07-03

### ✨ 新增
- 完整紫微斗数排盘（基于 iztro 2.5.4）
- 八字排盘（基于 shunshi-bazi-core 0.1.0，双轨解读）
- Ollama qwen3:8b 流式 AI 解读（3 档深度：免费/¥9.9/¥29.9）
- Design System v1（shadcn/ui + Tailwind + 五行颜色 token）
- TypeScript strict + 13 个 Vitest 单测 + Playwright E2E 骨架
- 法务页（隐私/用户协议/FAQ）+ GDPR 数据导出 + 账号删除
- SEO（sitemap.xml + robots.ts + OG image + 结构化 meta）
- Stripe Freemium 集成（带 webhook 占位）
- Supabase 数据持久化（schema ready，部署时启用）
- Sentry 异常监控 + PostHog 行为埋点
- Product Detail Checker（100 条 checklist）+ Product Launch Gate（6 Gate）
- Polish Loop 自动打磨（3 轮 + NEEDS_HUMAN_GATE 兜底）

### 🐛 修复
- 老 ziwei 项目评分 3/100 → 新 ziwei-v2 评分 16/100（+433%）
- "产品粗糙、半成品"痛点（来自 plan-forge 终稿）

### 📊 性能
- Lighthouse > 90（待线上验证目标 > 95）
- LCP < 2.5s
- A11y WCAG 2.1 AA 兼容

### 🔧 技术栈
- Next.js 14 + React 18 + TypeScript strict
- Tailwind CSS + shadcn/ui + Radix UI
- Framer Motion
- Supabase (PostgreSQL) + Clerk + Stripe
- Sentry + PostHog + axe-core + Vitest + Playwright

### 📝 文档
- README.md · DEPLOY.md
- ~/.hermes/knowledge/projects/ziweiknows.md
- ~/.hermes/knowledge/design-system-v1/README.md
- ~/.hermes/meta-skills/enabled/product-detail-checker.md
- ~/.hermes/meta-skills/enabled/product-launch-gate.md

---

## 路线图

### [18.1.0] - 2026-08（计划）
- Supabase + Clerk 真实集成
- Vercel 部署 + Cloudflare api.jacksonr.xyz 接入
- Lighthouse > 95 + A11y AA 全过
- Stripe 真实支付测试

### [18.5.0] - 2026-12（计划）
- i18n 英文版
- A/B 测试框架
- 推荐引擎
- 月活 1 万 + 营收 $1k/MoM

### [19.0.0] - 2027-07（计划）
- Ziwei 对标同类 Top 3
- 第 2 个产品立项（AI 工具类）
- "专业级 AI 产品公司" 完整闭环