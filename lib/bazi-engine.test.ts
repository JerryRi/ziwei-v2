import { describe, it, expect } from "vitest";
import { calculateBazi, wuxingDistribution, favorableElements } from "@/lib/bazi-engine";

describe("bazi-engine", () => {
  it("基础排盘：1990-01-15 12:00 男", () => {
    const chart = calculateBazi({ date: "1990-01-15", hour: 12, gender: "male" });
    expect(chart.dayMaster).toBeTruthy();
    expect(chart.zodiac).toBe("蛇");
    expect(chart.pillars.year.ganzhi).toBeTruthy();
    expect(chart.pillars.month.ganzhi).toBeTruthy();
    expect(chart.pillars.day.ganzhi).toBeTruthy();
    expect(chart.pillars.hour.ganzhi).toBeTruthy();
  });

  it("五行分布统计", () => {
    const chart = calculateBazi({ date: "1990-01-15", hour: 12, gender: "male" });
    const dist = wuxingDistribution(chart);
    const total: number = Object.values(dist).reduce<number>((s, n) => s + (n as number), 0);
    expect(total).toBeGreaterThanOrEqual(4); // 四柱至少有 4 个五行
  });

  it("喜用神返回最弱的 2 个五行", () => {
    const dist = { 金: 0, 木: 3, 水: 1, 火: 2, 土: 4 };
    const fav = favorableElements(dist);
    expect(fav).toContain("金");
    expect(fav).toContain("水");
  });

  it("女性排盘正常", () => {
    const chart = calculateBazi({ date: "2000-06-20", hour: 8, gender: "female" });
    expect(chart.dayMaster).toBeTruthy();
  });

  it("不同时辰排盘不同", () => {
    const morning = calculateBazi({ date: "1990-01-15", hour: 8, gender: "male" });
    const evening = calculateBazi({ date: "1990-01-15", hour: 20, gender: "male" });
    expect(morning.pillars.hour.ganzhi).not.toBe(evening.pillars.hour.ganzhi);
  });
});