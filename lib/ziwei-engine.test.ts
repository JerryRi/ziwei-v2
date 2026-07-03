import { describe, it, expect } from "vitest";
import { calculateZiwei, wuxingColor, brightnessLevel } from "@/lib/ziwei-engine";

describe("ziwei-engine", () => {
  it("基础排盘：1990-01-15 12:00 男", () => {
    const chart = calculateZiwei({ date: "1990-01-15", hour: 12, gender: "male" });
    expect(chart.solarDate).toContain("1990");
    expect(chart.zodiac).toBeTruthy();
    expect(chart.palaces).toHaveLength(12);
    expect(chart.fiveElementsClass).toBeTruthy();
  });

  it("命宫有且只有一个", () => {
    const chart = calculateZiwei({ date: "1990-01-15", hour: 12, gender: "male" });
    const originalPalaces = chart.palaces.filter((p) => p.isOriginalPalace);
    expect(originalPalaces).toHaveLength(1);
  });

  it("身宫有且只有一个", () => {
    const chart = calculateZiwei({ date: "1990-01-15", hour: 12, gender: "male" });
    const bodyPalaces = chart.palaces.filter((p) => p.isBodyPalace);
    expect(bodyPalaces).toHaveLength(1);
  });

  it("五行颜色映射正确", () => {
    expect(wuxingColor("金")).toBe("#fbbf24");
    expect(wuxingColor("木")).toBe("#10b981");
    expect(wuxingColor("水")).toBe("#3b82f6");
    expect(wuxingColor("火")).toBe("#ef4444");
    expect(wuxingColor("土")).toBe("#a16207");
  });

  it("亮度等级判定", () => {
    expect(brightnessLevel("庙")).toBe("bright");
    expect(brightnessLevel("旺")).toBe("bright");
    expect(brightnessLevel("得")).toBe("mutual");
    expect(brightnessLevel("陷")).toBe("weak");
    expect(brightnessLevel(undefined)).toBe("empty");
  });
});

describe("ziwei-engine 多场景", () => {
  it("女性排盘", () => {
    const chart = calculateZiwei({ date: "2000-06-20", hour: 8, gender: "female" });
    expect(chart.palaces).toHaveLength(12);
  });

  it("不同时辰排盘结果不同", () => {
    const morning = calculateZiwei({ date: "1990-01-15", hour: 8, gender: "male" });
    const night = calculateZiwei({ date: "1990-01-15", hour: 20, gender: "male" });
    expect(morning.solarDate).toBe(night.solarDate);
    expect(morning.palaces.find((p) => p.isOriginalPalace)?.name).not.toBe(
      night.palaces.find((p) => p.isOriginalPalace)?.name,
    );
  });

  it("闰月修正（fixLeap=true）", () => {
    const chart = calculateZiwei({ date: "2020-04-23", hour: 12, gender: "male" }); // 2020 闰四月
    expect(chart.palaces).toHaveLength(12);
  });
});