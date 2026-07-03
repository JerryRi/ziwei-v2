# ZiweiKnows v2 — 部署到生产环境

> 本文档覆盖从本地开发到生产部署的全流程。

## 1. 本地开发

### 1.1 前置条件

- macOS 14+ (Apple Silicon)
- Node.js 20+
- Ollama（本地 LLM）
- Python 3.11+（hg 系统需要）

### 1.2 启动步骤

```bash
# 1. 启动 Ollama（必须）
ollama serve &

# 2. 安装 npm 依赖
cd /Volumes/ORICO/workspace/ziwei-v2
npm install

# 3. 启动 Next.js dev server
PORT=3033 npm run dev
# → http://localhost:3033
```

### 1.3 验证清单

- [ ] http://localhost:3033/ 返回 200 + 紫微知道标题
- [ ] http://localhost:3033/birth-input 返回 200 + 输入表单
- [ ] POST /api/ziwei/calculate 返回完整命盘
- [ ] POST /api/ziwei/interpret 返回流式 AI 解读

### 1.4 跑质量检查

```bash
# TypeScript
npx tsc --noEmit

# 单测
npm test

# 产品级 checklist（hg v18.0）
python3 ~/.hermes/scripts/product_detail_checker.py scan .

# Polish Loop（自动打磨）
python3 ~/.hermes/hg-runtimes/hg_v18_0/runtime/polish_loop.py \
  --task-id ziwei-v2 \
  --project-path .
```

## 2. 生产部署

### 2.1 推荐平台

**首选：Vercel**（零配置 Next.js）
- 自动 CI/CD from GitHub
- Edge Functions 全球部署
- 自带 preview deployment

**备选：自托管（Docker）**
- 你的家用 nginx + Cloudflare Tunnel 模式
- 适合需要 Ollama 本地推理的场景

### 2.2 Vercel 部署步骤

```bash
# 1. 推送到 GitHub
cd /Volumes/ORICO/workspace/ziwei-v2
git init
git add -A
git commit -m "feat: ziwei-v2 v18.0 MVP"
gh repo create ziwei-v2 --public --source=. --remote=origin --push

# 2. 在 Vercel 导入
# → https://vercel.com/new
# → 选择 GitHub repo
# → Framework Preset: Next.js

# 3. 配置环境变量（Vercel Dashboard）
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_POSTHOG_KEY=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
OLLAMA_URL=http://your-ollama-host:11434/v1
OLLAMA_MODEL=qwen3:8b
```

### 2.3 Cloudflare 接入（api.jacksonr.xyz/ziwei-v2/）

```bash
# 编辑 cloudflared 配置
vim ~/.cloudflared/config.yaml
# 添加：
# - hostname: api.jacksonr.xyz
#   path: /ziwei-v2
#   service: http://localhost:3033  # 或 Vercel 域名
```

### 2.4 数据库初始化（Supabase）

```bash
# 在 Supabase SQL Editor 跑：
# 内容见 lib/supabase.ts 的 SCHEMA_SQL 常量
```

### 2.5 部署后必跑

```bash
# 1. 健康检查
curl https://api.jacksonr.xyz/ziwei-v2/api/health
# → {"status":"healthy",...}

# 2. Lighthouse 性能
npx lighthouse https://api.jacksonr.xyz/ziwei-v2 --view
# → Performance > 95

# 3. A11y 扫描
npx @axe-core/cli https://api.jacksonr.xyz/ziwei-v2

# 4. E2E 跑通
NEXT_PUBLIC_BASE_URL=https://api.jacksonr.xyz/ziwei-v2 npm run test:e2e

# 5. 产品级 gate
NEXT_PUBLIC_BASE_URL=https://api.jacksonr.xyz/ziwei-v2 \
  python3 ~/.hermes/scripts/product_launch_gate.py check \
  https://api.jacksonr.xyz/ziwei-v2 \
  .
```

## 3. 监控 + 运营

### 3.1 Sentry 异常监控
- 自动捕获客户端 + 服务端异常
- 性能监控（Web Vitals）
- Release tracking

### 3.2 PostHog 行为分析
- 用户旅程埋点
- 转化漏斗（生辰输入 → 排盘 → 解读 → 付费）
- Feature flag（v18.5 新功能 A/B）

### 3.3 关键业务指标（每日报表）
- 日活 DAU / 月活 MAU
- 排盘次数 / 解读次数 / 付费次数
- NPS（7 天后自动邮件）
- 留存曲线（D1 / D7 / D30）

## 4. 紧急回滚

### 4.1 Vercel 回滚
- Dashboard → Deployments → 选上一个 stable → "Promote to Production"

### 4.2 代码回滚
```bash
git revert HEAD
git push origin main  # Vercel 自动部署
```

### 4.3 数据回滚（Supabase）
- Supabase Dashboard → Database → Backups → Restore

## 5. 常见问题

### Q: Ollama 8-10 秒太慢？
A: 升级到 qwen3:32b 准确度更好但更慢，或换用外部 API（DeepSeek/通义千问）作 fallback。

### Q: Vercel 免费版有 10s 函数超时？
A: 是的。深度解读（2.5k tokens）会超时。建议：
- 标准/深度解读用 dedicated server（Render/Railway）
- 或换用 OpenAI gpt-4o-mini（流式 + 更快）

### Q: 如何升级到 v18.5？
A: 跟着 hg v18.5 roadmap：
- 阶段 2 (6 月)：Freemium + 用户系统
- 阶段 3 (12 月)：增长 + i18n + 性能优化

## 6. 联系

- Issues: GitHub Issues
- Email: dev@ziweiknows.com
- 文档: ~/.hermes/knowledge/projects/ziweiknows.md