import type { Metadata } from "next";

export const metadata: Metadata = { title: "常见问题 — 紫微知道" };

const FAQ = [
  { q: "紫微斗数是什么？", a: "紫微斗数是源自中国传统文化的命理学科，通过出生年、月、日、时排出命盘，分析性格、事业、感情、财运等人生方面。" },
  { q: "解读准确吗？", a: "紫微斗数作为传统文化参考，能提供有价值的视角。但命理不是科学预测，请理性对待。重大人生决策请咨询专业人士。" },
  { q: "数据隐私？", a: "你的生辰信息可以选择本地存储（浏览器）或服务器存储。你可以随时删除。我们不会出售你的数据。" },
  { q: "免费 vs 付费？", a: "基础排盘和简洁解读免费。标准/深度解读采用 AI 详细分析，按次付费。详细对比见解读页面。" },
  { q: "支持哪些时区？", a: "目前支持中国时区（UTC+8）。其他时区暂不支持，我们会持续优化。" },
  { q: "农历怎么输入？", a: "我们目前仅支持阳历输入。农历用户请先用日历工具转换后再输入。" },
];

export default function FaqPage() {
  return (
    <main className="container max-w-3xl py-16">
      <h1 className="mb-8 font-serif text-3xl font-bold md:text-4xl">常见问题</h1>
      <div className="space-y-6">
        {FAQ.map((item, i) => (
          <details
            key={i}
            className="group rounded-lg border bg-card p-6 transition-all hover:border-wuxing-mu/50"
          >
            <summary className="cursor-pointer text-base font-semibold marker:hidden">
              <span className="mr-2 text-wuxing-jin">Q.</span>
              {item.q}
              <span className="float-right text-muted-foreground transition-transform group-open:rotate-180">▼</span>
            </summary>
            <p className="mt-4 text-sm text-muted-foreground">
              <span className="mr-2 text-wuxing-mu">A.</span>
              {item.a}
            </p>
          </details>
        ))}
      </div>
    </main>
  );
}