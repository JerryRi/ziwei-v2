"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function BirthInputPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    year: "",
    month: "",
    day: "",
    hour: "12",
    gender: "male" as "male" | "female",
    calendarType: "solar" as "solar" | "lunar",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/ziwei/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("排盘失败，请检查输入");
      const data = await res.json();
      sessionStorage.setItem("ziwei-chart", JSON.stringify(data));
      router.push("/chart");
    } catch (err) {
      alert(err instanceof Error ? err.message : "排盘失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container max-w-2xl py-16">
      <header className="mb-8 text-center">
        <h1 className="mb-3 font-serif text-3xl font-bold md:text-4xl">输入生辰</h1>
        <p className="text-sm text-muted-foreground">请准确输入你的出生年月日时，排出你的命盘</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border bg-card p-8">
        {/* 历法选择 */}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">历法类型</legend>
          <div className="flex gap-4">
            {(["solar", "lunar"] as const).map((t) => (
              <label key={t} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name="calendarType"
                  value={t}
                  checked={form.calendarType === t}
                  onChange={(e) => setForm({ ...form, calendarType: e.target.value as any })}
                  className="accent-primary"
                />
                <span className="text-sm">{t === "solar" ? "阳历" : "农历"}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* 日期输入 */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label htmlFor="year" className="mb-1 block text-sm font-medium">年</label>
            <input
              id="year" type="number" min="1900" max="2100" required
              value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="1990"
            />
          </div>
          <div>
            <label htmlFor="month" className="mb-1 block text-sm font-medium">月</label>
            <input
              id="month" type="number" min="1" max="12" required
              value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="1"
            />
          </div>
          <div>
            <label htmlFor="day" className="mb-1 block text-sm font-medium">日</label>
            <input
              id="day" type="number" min="1" max="31" required
              value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="1"
            />
          </div>
        </div>

        {/* 时辰 */}
        <div>
          <label htmlFor="hour" className="mb-1 block text-sm font-medium">时辰（24小时制）</label>
          <input
            id="hour" type="number" min="0" max="23" required
            value={form.hour} onChange={(e) => setForm({ ...form, hour: e.target.value })}
            className="w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            子时 23-01 · 丑时 01-03 · 寅时 03-05 · ... · 亥时 21-23
          </p>
        </div>

        {/* 性别 */}
        <fieldset>
          <legend className="mb-2 text-sm font-medium">性别</legend>
          <div className="flex gap-4">
            {([["male", "男"], ["female", "女"]] as const).map(([v, l]) => (
              <label key={v} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio" name="gender" value={v}
                  checked={form.gender === v}
                  onChange={(e) => setForm({ ...form, gender: e.target.value as any })}
                  className="accent-primary"
                />
                <span className="text-sm">{l}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* 提交 */}
        <Button type="submit" size="lg" className="w-full" loading={loading} disabled={loading}>
          {loading ? "正在排盘..." : "开始排盘"}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          提交即表示同意 <a href="/privacy" className="underline">隐私政策</a> 和 <a href="/terms" className="underline">用户协议</a>
        </p>
      </form>
    </main>
  );
}