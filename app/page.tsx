import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="container flex flex-col items-center gap-8 py-24 text-center md:py-32">
        <div className="inline-flex items-center rounded-full border border-wuxing-mu/30 bg-wuxing-mu/5 px-4 py-1.5 text-sm font-medium text-wuxing-mu">
          <span className="mr-2 h-2 w-2 rounded-full bg-wuxing-mu" aria-hidden="true" />
          传统命理 · AI 解读
        </div>

        <h1 className="max-w-3xl font-serif text-4xl font-bold tracking-tight md:text-6xl">
          一念之间
          <span className="block bg-gradient-to-r from-wuxing-jin via-wuxing-huo to-wuxing-mu bg-clip-text text-transparent">
            洞见人生
          </span>
        </h1>

        <p className="max-w-2xl text-lg text-muted-foreground md:text-xl">
          基于 14 主星 + 12 宫位 + 四化飞星的专业排盘系统，
          配合 AI 大模型，给你一份属于自己的命理解读。
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/birth-input">开始排盘</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/learn">了解紫微</Link>
          </Button>
        </div>

        <p className="mt-2 text-xs text-muted-foreground">
          完全免费 · 30 秒出结果 · 隐私保护
        </p>
      </section>

      {/* Features */}
      <section className="container py-24">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { title: "专业排盘", desc: "基于千年紫微斗数传统，14 主星 + 12 宫位精确计算", icon: "📊" },
            { title: "AI 解读", desc: "结合大模型技术，给出深度个性化的人生洞察", icon: "🤖" },
            { title: "隐私保护", desc: "生辰信息本地处理，不上传第三方服务器", icon: "🔒" },
          ].map((f) => (
            <div
              key={f.title}
              className="group rounded-lg border bg-card p-6 transition-all hover:border-wuxing-mu/50 hover:shadow-md"
            >
              <div className="mb-4 text-4xl" aria-hidden="true">{f.icon}</div>
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 五行彩条 */}
      <section className="container py-12">
        <div className="grid grid-cols-5 gap-2 text-center text-xs font-medium">
          {[
            { wuxing: "金", color: "wuxing-jin" },
            { wuxing: "木", color: "wuxing-mu" },
            { wuxing: "水", color: "wuxing-shui" },
            { wuxing: "火", color: "wuxing-huo" },
            { wuxing: "土", color: "wuxing-tu" },
          ].map((e) => (
            <div key={e.wuxing} className={`h-1 rounded-full bg-${e.color}`} aria-hidden="true" />
          ))}
        </div>
      </section>
    </main>
  );
}