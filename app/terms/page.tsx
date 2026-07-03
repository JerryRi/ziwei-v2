import type { Metadata } from "next";

export const metadata: Metadata = { title: "用户协议 — 紫微知道" };

export default function TermsPage() {
  return (
    <main className="container max-w-3xl py-16">
      <article className="prose prose-slate dark:prose-invert">
        <h1>用户协议</h1>
        <p className="text-sm text-muted-foreground">最后更新：2026-07-03</p>

        <h2>1. 服务说明</h2>
        <p>紫微知道提供基于传统紫微斗数理论的 AI 命理解读服务，作为<strong>传统文化体验和娱乐参考</strong>。</p>

        <h2>2. 服务性质声明</h2>
        <p className="rounded-md border border-wuxing-huo/30 bg-wuxing-huo/5 p-4">
          <strong>重要提示：</strong>命理解读属于传统文化体验和参考，<strong>不构成专业建议</strong>。
          重大人生决策请咨询相关专业人士（医生、律师、心理咨询师等）。
        </p>

        <h2>3. 用户行为规范</h2>
        <ul>
          <li>不得使用本服务进行任何违法违规活动</li>
          <li>不得恶意攻击、破解或干扰服务正常运行</li>
          <li>尊重其他用户和文化传统</li>
        </ul>

        <h2>4. 知识产权</h2>
        <p>本服务采用的排盘算法、AI 解读模型、UI 设计等知识产权归我们所有。未经许可不得复制、修改或商用。</p>

        <h2>5. 免责声明</h2>
        <ul>
          <li>命理解读结果仅供参考，不保证准确性</li>
          <li>因网络、设备等不可抗力导致服务中断，我们不承担责任</li>
          <li>因用户自身原因造成的损失，我们不承担责任</li>
        </ul>

        <h2>6. 协议变更</h2>
        <p>我们保留根据法律法规变化和服务调整需要修改本协议的权利。重大变更会提前通知。</p>
      </article>
    </main>
  );
}