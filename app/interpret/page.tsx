"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { ZiweiChart } from "@/lib/ziwei-engine";

type Depth = "brief" | "standard" | "deep";

const DEPTH_OPTIONS: Array<{ value: Depth; label: string; price: string }> = [
  { value: "brief", label: "简洁解读", price: "免费" },
  { value: "standard", label: "标准解读", price: "¥9.9" },
  { value: "deep", label: "深度解读", price: "¥29.9" },
];

export default function InterpretPage() {
  const params = useSearchParams();
  const chartParam = params.get("chart");
  const chart: ZiweiChart | null = chartParam ? JSON.parse(chartParam) : null;

  const [depth, setDepth] = useState<Depth>("brief");
  const [focus, setFocus] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function startInterpret() {
    if (!chart) return;
    setStreaming(true);
    setError(null);
    setResult("");

    try {
      const res = await fetch("/api/ziwei/interpret", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chart, depth, focus: focus || undefined }),
      });
      if (!res.ok || !res.body) throw new Error(`解读失败: ${res.status}`);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const payload = line.slice(6);
            if (payload === "[DONE]") continue;
            try {
              const json = JSON.parse(payload);
              const delta = json.choices?.[0]?.delta?.content || "";
              fullText += delta;
              setResult(fullText);
            } catch {}
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "解读失败，请重试");
    } finally {
      setStreaming(false);
    }
  }

  if (!chart) {
    return (
      <main className="container max-w-2xl py-16 text-center">
        <h1 className="mb-4 text-2xl font-semibold">未找到命盘</h1>
        <Button asChild><Link href="/birth-input">去排盘</Link></Button>
      </main>
    );
  }

  return (
    <main className="container max-w-3xl py-12">
      <header className="mb-8 text-center">
        <h1 className="mb-2 font-serif text-3xl font-bold md:text-4xl">AI 命盘解读</h1>
        <p className="text-sm text-muted-foreground">
          {chart.solarDate} · {chart.fiveElementsClass}
        </p>
      </header>

      {/* 深度选择 */}
      <section className="mb-6">
        <fieldset className="grid gap-3 md:grid-cols-3">
          <legend className="sr-only">解读深度</legend>
          {DEPTH_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`cursor-pointer rounded-lg border p-4 transition-all ${
                depth === opt.value
                  ? "border-wuxing-jin bg-wuxing-jin/5 ring-2 ring-wuxing-jin"
                  : "bg-card hover:border-wuxing-jin/50"
              }`}
            >
              <input
                type="radio"
                name="depth"
                value={opt.value}
                checked={depth === opt.value}
                onChange={(e) => setDepth(e.target.value as Depth)}
                className="sr-only"
              />
              <div className="text-base font-semibold">{opt.label}</div>
              <div className="mt-1 text-sm text-muted-foreground">{opt.price}</div>
            </label>
          ))}
        </fieldset>
      </section>

      {/* 关注点（可选） */}
      <section className="mb-6">
        <label htmlFor="focus" className="mb-2 block text-sm font-medium">关注点（可选）</label>
        <input
          id="focus"
          type="text"
          value={focus}
          onChange={(e) => setFocus(e.target.value)}
          placeholder="例：事业发展、感情婚姻、流年运势"
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </section>

      {/* 解读按钮 */}
      <section className="mb-8 flex justify-center">
        <Button size="lg" onClick={startInterpret} loading={streaming} disabled={streaming}>
          {streaming ? "正在解读..." : depth === "brief" ? "免费解读" : `支付${DEPTH_OPTIONS.find((o) => o.value === depth)?.price}解读`}
        </Button>
      </section>

      {/* 结果区 */}
      {error && (
        <div className="mb-6 rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive" role="alert">
          {error}
        </div>
      )}

      {(result || streaming) && (
        <section className="rounded-lg border bg-card p-6 md:p-8">
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed">{result || "正在生成解读..."}</pre>
            {streaming && <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-current" aria-label="生成中" />}
          </div>
        </section>
      )}

      {/* 重置 */}
      {!streaming && result && (
        <section className="mt-6 flex justify-center">
          <Button variant="outline" onClick={() => { setResult(""); setFocus(""); }}>
            重新解读
          </Button>
        </section>
      )}
    </main>
  );
}