# ZiweiKnows v2

> Professional-grade AI 紫微斗数解读应用，基于 hg v18.0 Professional Product Company OS

## 技术栈

- **Framework**: Next.js 14 + React 18 + TypeScript (strict)
- **Styling**: Tailwind CSS + shadcn/ui + Radix UI
- **Animation**: Framer Motion
- **Auth**: Clerk
- **Database**: Supabase (PostgreSQL)
- **Payment**: Stripe
- **Monitoring**: Sentry
- **Analytics**: PostHog
- **i18n**: next-intl (zh-CN + en)
- **Testing**: Vitest + Playwright + axe-core
- **Quality Gate**: hg v18.0 product-detail-checker + product-launch-gate

## 设计系统

应用 hg v18.0 Design System v1：`~/.hermes/knowledge/design-system-v1/README.md`

## 质量保证

每个 PR 必须通过：
- ✅ `npm run type-check` — TypeScript strict
- ✅ `npm run lint` — ESLint
- ✅ `npm run test` — Vitest 单测
- ✅ `npm run test:e2e` — Playwright E2E
- ✅ `npm run product-check` — product-detail-checker ≥ 85 分
- ✅ `npm run launch-gate` — 6 Gate 全过

## 开发

```bash
# 安装依赖
npm install

# 开发服务器
npm run dev
# → http://localhost:3000

# 类型检查
npm run type-check

# 测试
npm run test
npm run test:e2e

# Lighthouse 性能审计
npm run lighthouse

# 产品级检查（hg v18.0）
npm run product-check

# 上线门控（hg v18.0）
npm run launch-gate

# Polish Loop（自动打磨直到 85 分）
npm run polish
```

## 项目结构

```
ziwei-v2/
├── app/
│   ├── api/ziwei/calculate/route.ts    # 排盘 API
│   ├── birth-input/page.tsx            # 生辰输入
│   ├── chart/                          # 命盘展示（待开发）
│   ├── privacy/page.tsx                # 隐私政策
│   ├── terms/page.tsx                  # 用户协议
│   ├── globals.css                     # Design System tokens
│   ├── layout.tsx                      # 根布局 + ErrorBoundary
│   ├── page.tsx                        # Landing
│   ├── not-found.tsx                   # 404
│   ├── global-error.tsx                # 500
│   ├── sitemap.ts                      # SEO
│   └── robots.ts                       # SEO
├── components/ui/
│   ├── button.tsx                      # shadcn/ui 按钮
│   └── skeleton.tsx                    # Skeleton + EmptyState + ErrorBoundary
├── lib/
│   └── utils.ts                        # cn / wuxing / format
├── public/
├── docs/
├── package.json
├── tsconfig.json                       # strict: true
├── tailwind.config.ts                  # Design System v1 tokens
├── next.config.mjs                     # 安全 headers
└── README.md
```

## 下一步（W2-W8，按 hg v18.0 MVP 路线）

- [ ] 集成真实 bazi.ts 排盘引擎（从老项目迁移）
- [ ] Chart 展示页（12 宫位 + 14 主星 + 五行颜色）
- [ ] AI 解读（Ollama qwen3:8b 或外部 API）
- [ ] Clerk 登录 + 数据持久化
- [ ] Stripe Freemium 接入
- [ ] Sentry + PostHog 埋点
- [ ] Vitest 单测（核心函数）
- [ ] Playwright E2E（核心流程）
- [ ] axe-core A11y 扫描
- [ ] Lighthouse 性能审计（目标 > 95）

## 进度追踪

```bash
# 当前产品级评分
npm run product-check
# → overall_score / rating

# Polish Loop 自动打磨
npm run polish
# → 3 轮自动修复 → 评分
```