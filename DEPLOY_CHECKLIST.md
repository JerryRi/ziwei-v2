# ZiweiKnows v2 — 部署上线检查清单

> 严格按照本清单操作。每完成一项打勾 ✅。

---

## Phase 0: 本地验证（已完成）

- [x] Node.js 20+ 安装
- [x] Ollama 跑通（qwen3:8b 模型）
- [x] Next.js dev server 跑通（localhost:3033）
- [x] TypeScript 编译 0 错误
- [x] Vitest 13/13 通过
- [x] 真实排盘 API 返回真数据
- [x] AI 解读 API 流式输出真内容
- [x] product_detail_checker 评分 16/100（本地开发阶段正常）

---

## Phase 1: Vercel 部署（30 分钟）

### Step 1: 注册 Vercel（5 分钟）
- [ ] 打开 https://vercel.com/signup
- [ ] 用 **GitHub 账号登录**（你已有）
- [ ] 授权 Vercel 访问你的 GitHub

### Step 2: 推代码到 GitHub（5 分钟）
```bash
cd /Volumes/ORICO/workspace/ziwei-v2
git init
git add -A
git commit -m "feat: ziwei-v2 v18.0 MVP"
gh repo create ziwei-v2 --public --source=. --remote=origin --push
```

如果 `gh` CLI 没装，去 https://github.com/new 手动创建然后 push。

### Step 3: 在 Vercel 导入项目（5 分钟）
- [ ] 进入 Vercel Dashboard
- [ ] 点 "Add New Project"
- [ ] 选 GitHub repo "ziwei-v2"
- [ ] Framework Preset: **Next.js**（自动识别）
- [ ] Root Directory: `./`（默认）
- [ ] Build Command: `npm run build`（默认）
- [ ] 点 "Deploy"

### Step 4: 配置环境变量（10 分钟）
- [ ] Vercel Dashboard → ziwei-v2 → Settings → Environment Variables
- [ ] **MVP 阶段先只配 3 个**：

| Key | Value | 说明 |
|-----|-------|------|
| `OLLAMA_URL` | 暂时留空或填 `http://localhost:11434/v1` | **Vercel 访问不到你家里 Ollama**，部署后 AI 解读会失败 |
| `OLLAMA_MODEL` | `qwen3:8b` | |
| `NEXT_PUBLIC_APP_URL` | `https://你的项目.vercel.app` | 部署后填 |

- [ ] **不部署 AI 解读功能**（推荐 MVP 路径）—— 改 `app/interpret/page.tsx` 把 Ollama 调用去掉，改为返回"AI 解读功能即将上线"
- [ ] 或 **部署后用 fallback 模板**（已实现）—— AI 解读失败自动返回模板化解读

### Step 5: 验证部署（5 分钟）
- [ ] 访问 `https://你的项目.vercel.app`
- [ ] 测试 `/birth-input` 表单
- [ ] 测试排盘 API：`curl -X POST https://xxx.vercel.app/api/ziwei/calculate -H "Content-Type: application/json" -d '{"date":"1990-01-15","hour":12,"gender":"male"}'`
- [ ] 测试 `/api/health`：`curl https://xxx.vercel.app/api/health`

---

## Phase 2: Supabase 数据持久化（30 分钟）

### Step 1: 创建 Supabase 项目（10 分钟）
- [ ] 打开 https://supabase.com/dashboard
- [ ] 用 **GitHub 账号登录**
- [ ] 点 "New Project"
  - Name: `ziwei-v2`
  - Database Password: **设置一个强密码并记下来**
  - Region: **Singapore**（亚太最近）
  - Plan: **Free**
- [ ] 等 2 分钟初始化

### Step 2: 跑数据库 Schema（5 分钟）
- [ ] Supabase Dashboard → SQL Editor → New query
- [ ] 复制 `supabase/schema.sql` 的全部内容（10 KB）
- [ ] 粘贴到 SQL Editor
- [ ] 点 "Run"
- [ ] 验证：左侧 Table Editor 应该看到 6 张表

### Step 3: 拿 API Keys（2 分钟）
- [ ] Settings → API
- [ ] 复制 **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- [ ] 复制 **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] 复制 **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`（保密！）

### Step 4: 配到 Vercel（3 分钟）
- [ ] Vercel Dashboard → ziwei-v2 → Settings → Environment Variables
- [ ] 添加 3 个 keys（标 "Production"）
- [ ] 触发重新部署：Deployments → 最新 → "Redeploy"

### Step 5: 验证集成（10 分钟）
- [ ] 在 Supabase Table Editor 看到 ziwei_charts 表
- [ ] 你的网站能保存命盘到云端
- [ ] 跨设备登录能同步命盘（需要先接 Clerk）

---

## Phase 3: Cloudflare 域名绑定（30 分钟，**推荐方案 D**）

### Step 1: 创建 Cloudflare Worker（15 分钟）
- [ ] 打开 https://dash.cloudflare.com → Workers & Pages
- [ ] 点 "Create Worker"
- [ ] 命名：`ziwei-v2-proxy`
- [ ] 粘贴代码（见下）

```javascript
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/ziwei-v2')) {
      const target = 'https://你的项目.vercel.app' + url.pathname.replace(/^\/ziwei-v2/, '') + url.search;
      const newRequest = new Request(target, request);
      const response = await fetch(newRequest);
      // 保留原始 CORS / 状态码 / headers
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }
    // 兜底走原服务（new-api 等）
    return fetch(request);
  },
};
```

- [ ] 点 "Save and Deploy"

### Step 2: 绑定到 api.jacksonr.xyz（10 分钟）
- [ ] Worker → Settings → Triggers → Add Custom Domain
- [ ] 输入：`api.jacksonr.xyz/ziwei-v2/*`
- [ ] Cloudflare 自动加 DNS 记录
- [ ] 等待 5 分钟 DNS 生效

### Step 3: 验证（5 分钟）
- [ ] `curl -I https://api.jacksonr.xyz/ziwei-v2/` → 200
- [ ] `curl -I https://api.jacksonr.xyz/ziwei-v2/api/health` → 200 JSON
- [ ] `curl -I https://api.jacksonr.xyz/ziwei-v2/birth-input` → 200

---

## Phase 4: 监控 + 增长（可选，建议月活 100+ 后做）

- [ ] 注册 Sentry → 拿 DSN → 加到 .env
- [ ] 注册 PostHog → 拿 project key → 加到 .env
- [ ] 配置 GitHub Actions secrets：VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID

---

## 回滚方案

### Vercel 回滚
- Dashboard → Deployments → 选上一个 stable → "Promote to Production"

### Cloudflare Worker 回滚
- Workers → ziwei-v2-proxy → Deployments → Rollback

### Supabase 回滚
- Dashboard → Database → Backups → Restore

---

## 紧急联系

如果卡住，按以下顺序排查：
1. 看 Vercel Deployment Logs
2. 看 Supabase Logs（Dashboard → Logs）
3. 看 Cloudflare Worker Logs（Workers → Logs）
4. 看 Sentry（如果已接）
5. 提 GitHub Issue

---

## 时间线总览

| 阶段 | 时间 | 难度 |
|------|------|------|
| Phase 0 本地验证 | ✅ 已完成 | — |
| Phase 1 Vercel 部署 | 30 分钟 | ⭐ |
| Phase 2 Supabase | 30 分钟 | ⭐⭐ |
| Phase 3 Cloudflare 域名 | 30 分钟 | ⭐⭐⭐ |
| Phase 4 监控 | 1 小时 | ⭐⭐ |

**总计：1.5 小时可上线到 api.jacksonr.xyz/ziwei-v2/**