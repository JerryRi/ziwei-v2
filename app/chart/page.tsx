"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { brightnessLevel, type ZiweiChart, type ZiweiPalace, type ZiweiStar } from "@/lib/ziwei-engine";

export default function ChartPage() {
  const [chart, setChart] = useState<ZiweiChart | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem("ziwei-chart");
    if (!raw) {
      setError("未找到命盘数据，请重新输入生辰");
      return;
    }
    try {
      setChart(JSON.parse(raw));
    } catch {
      setError("命盘数据格式错误");
    }
  }, []);

  if (error) {
    return (
      <main className="container max-w-2xl py-16 text-center">
        <h1 className="mb-4 text-2xl font-semibold">未找到命盘</h1>
        <p className="mb-6 text-muted-foreground">{error}</p>
        <Button asChild>
          <Link href="/birth-input">重新排盘</Link>
        </Button>
      </main>
    );
  }

  if (!chart) {
    return (
      <main className="container max-w-2xl py-16">
        <Skeleton className="mb-4 h-12 w-1/2" />
        <Skeleton className="mb-8 h-32 w-full" />
        <Skeleton className="h-96 w-full" />
      </main>
    );
  }

  const originalPalace = chart.palaces.find((p) => p.isOriginalPalace);
  const bodyPalace = chart.palaces.find((p) => p.isBodyPalace);

  return (
    <main className="container py-12">
      {/* 头部信息 */}
      <header className="mb-8 text-center">
        <h1 className="mb-2 font-serif text-3xl font-bold md:text-4xl">你的紫微命盘</h1>
        <div className="text-sm text-muted-foreground">
          {chart.solarDate}（农历 {chart.lunarDate}）· {chart.zodiac}年 · {chart.fiveElementsClass}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          命宫：<span className="font-semibold text-foreground">{originalPalace?.name}宫</span>
          {" · "}
          身宫：<span className="font-semibold text-foreground">{bodyPalace?.name}宫</span>
        </div>
      </header>

      {/* 12 宫位网格 */}
      <section className="mb-12">
        <h2 className="mb-4 text-lg font-semibold">十二宫位</h2>
        <div className="grid grid-cols-4 gap-2 md:gap-3">
          {chart.palaces.map((palace) => (
            <PalaceCard key={palace.index} palace={palace} />
          ))}
        </div>
      </section>

      {/* 主星图例 */}
      <section className="mb-12 rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">主星亮度图例</h2>
        <div className="grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <Legend color="text-wuxing-jin" label="庙 / 旺" desc="最佳状态" />
          <Legend color="text-wuxing-mu" label="得 / 利 / 平" desc="平稳状态" />
          <Legend color="text-wuxing-shui opacity-60" label="不 / 陷" desc="弱势状态" />
          <Legend color="text-muted-foreground" label="无亮度" desc="中性" />
        </div>
      </section>

      {/* 操作按钮 */}
      <section className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild size="lg">
          <Link href={`/interpret?chart=${encodeURIComponent(JSON.stringify(chart))}`}>
            开始 AI 解读
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/birth-input">重新排盘</Link>
        </Button>
      </section>
    </main>
  );
}

function PalaceCard({ palace }: { palace: ZiweiPalace }) {
  return (
    <div
      className={`rounded-md border p-3 transition-all ${
        palace.isOriginalPalace
          ? "border-wuxing-jin bg-wuxing-jin/5 ring-2 ring-wuxing-jin"
          : palace.isBodyPalace
          ? "border-wuxing-mu bg-wuxing-mu/5"
          : "bg-card"
      }`}
    >
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="font-semibold">{palace.name}</span>
        <span className="text-muted-foreground">{palace.heavenlyStem}{palace.earthlyBranch}</span>
      </div>

      {/* 主星 */}
      {palace.majorStars.map((star, i) => (
        <StarChip key={i} star={star} />
      ))}

      {/* 辅星 */}
      {palace.minorStars.length > 0 && (
        <div className="mt-1 text-xs text-muted-foreground">
          {palace.minorStars.slice(0, 2).map((s) => s.name).join(" · ")}
          {palace.minorStars.length > 2 && ` +${palace.minorStars.length - 2}`}
        </div>
      )}

      {/* 长生 12 */}
      <div className="mt-2 text-xs text-muted-foreground">长生：{palace.changsheng12}</div>
    </div>
  );
}

function StarChip({ star }: { star: ZiweiStar }) {
  const level = brightnessLevel(star.brightness);
  const colorClass = level === "bright"
    ? "text-wuxing-jin font-bold"
    : level === "mutual"
    ? "text-wuxing-mu"
    : level === "weak"
    ? "text-muted-foreground opacity-60"
    : "text-muted-foreground";
  return (
    <div className={`text-sm ${colorClass}`} title={star.brightness || ""}>
      {star.name}
      {star.brightness && <span className="ml-1 text-xs">({star.brightness})</span>}
    </div>
  );
}

function Legend({ color, label, desc }: { color: string; label: string; desc: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`text-sm font-semibold ${color}`}>{label}</span>
      <span className="text-xs text-muted-foreground">{desc}</span>
    </div>
  );
}