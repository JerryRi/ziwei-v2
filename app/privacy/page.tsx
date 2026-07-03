import type { Metadata } from "next";

export const metadata: Metadata = { title: "隐私政策 — 紫微知道" };

export default function PrivacyPage() {
  return (
    <main className="container max-w-3xl py-16">
      <article className="prose prose-slate dark:prose-invert">
        <h1>隐私政策</h1>
        <p className="text-sm text-muted-foreground">最后更新：2026-07-03</p>

        <h2>1. 信息收集</h2>
        <p>紫微知道（以下简称"我们"）尊重并保护用户隐私。我们仅收集为你提供排盘解读所必需的最少信息：</p>
        <ul>
          <li>出生年月日时（用于紫微排盘）</li>
          <li>性别（用于命盘阴阳判定）</li>
        </ul>

        <h2>2. 信息使用</h2>
        <p>你的生辰信息仅用于排盘和解读，<strong>不会用于其他目的</strong>，<strong>不会出售给第三方</strong>。</p>

        <h2>3. 信息存储</h2>
        <p>你的生辰信息可以选择存储在你的浏览器本地（localStorage），也可以选择存储在我们的服务器（用于跨设备访问）。你可以随时删除。</p>

        <h2>4. Cookie 使用</h2>
        <p>我们仅使用必要的功能 Cookie（保持登录状态、记住偏好），不使用追踪 Cookie。</p>

        <h2>5. 你的权利</h2>
        <p>你有权随时：</p>
        <ul>
          <li>查看我们存储的你的所有数据</li>
          <li>导出你的数据（JSON 格式）</li>
          <li>删除你的账号和所有数据</li>
        </ul>

        <h2>6. 联系我们</h2>
        <p>如有隐私相关问题，请联系：privacy@ziweiknows.com</p>

        <p className="text-sm text-muted-foreground">本政策遵循《个人信息保护法》和 GDPR 要求。</p>
      </article>
    </main>
  );
}