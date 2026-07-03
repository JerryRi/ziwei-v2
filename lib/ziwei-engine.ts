/**
 * 紫微斗数排盘引擎（基于 iztro 库 ^2.5.4）
 *
 * 入口：calculateZiwei(input) → ZiweiChart
 */

import { astro } from "iztro";

export interface ZiweiInput {
  date: string;
  hour: number;
  gender: "male" | "female";
  calendarType?: "solar" | "lunar";
}

export interface ZiweiStar {
  name: string;
  type: "major" | "minor" | "adjective" | "tough" | "soft";
  brightness?: string;
  mutagen?: string;
}

export interface ZiweiPalace {
  index: number;
  name: string;
  isBodyPalace: boolean;
  isOriginalPalace: boolean;
  heavenlyStem: string;
  earthlyBranch: string;
  majorStars: ZiweiStar[];
  minorStars: ZiweiStar[];
  adjectiveStars: ZiweiStar[];
  changsheng12: string;
  boshi12: string;
  jiangqian12: string;
  suiqian12: string;
  ages: number[];
}

export interface ZiweiChart {
  input: ZiweiInput;
  solarDate: string;
  lunarDate: string;
  chineseDate: string;
  time: string;
  timeRange: string;
  zodiac: string;
  sign: string;
  soul: string;
  body: string;
  earthlyBranchOfSoulPalace: string;
  earthlyBranchOfBodyPalace: string;
  fiveElementsClass: string;
  palaces: ZiweiPalace[];
  generated_at: string;
  version: string;
}

type IztroStar = {
  name: string;
  type: string;
  scope?: string;
  brightness?: string;
  mutagen?: string;
};

function transformStars(raw: IztroStar[] | undefined): ZiweiStar[] {
  return (raw || []).map((s) => ({
    name: s.name,
    type: (s.type as ZiweiStar["type"]) || "adjective",
    brightness: s.brightness,
    mutagen: s.mutagen,
  }));
}

function transformPalace(raw: any, index: number): ZiweiPalace {
  return {
    index,
    name: raw.name,
    isBodyPalace: !!raw.isBodyPalace,
    isOriginalPalace: !!raw.isOriginalPalace,
    heavenlyStem: raw.heavenlyStem || "",
    earthlyBranch: raw.earthlyBranch || "",
    majorStars: transformStars(raw.majorStars),
    minorStars: transformStars(raw.minorStars),
    adjectiveStars: transformStars(raw.adjectiveStars),
    changsheng12: raw.changsheng12 || "",
    boshi12: raw.boshi12 || "",
    jiangqian12: raw.jiangqian12 || "",
    suiqian12: raw.suiqian12 || "",
    ages: raw.ages || [],
  };
}

/** iztro 时辰参数：0-12（子=0，丑=1 ... 亥=11，晚子=12） */
function normalizeHour(hour24: number): number {
  // iztro 实际接受 0-12，子时=0，丑=1，...，亥=11，23:00-00:59=晚子=12
  if (hour24 === 23) return 12; // 晚子时
  return Math.floor((hour24 + 1) / 2); // 0-1→0, 2-3→1, ..., 22-23→11
}

export function calculateZiwei(input: ZiweiInput): ZiweiChart {
  const iztroHour = normalizeHour(input.hour);
  const raw = astro.bySolar(input.date, iztroHour, input.gender, true, "zh-CN");

  return {
    input,
    solarDate: raw.solarDate,
    lunarDate: raw.lunarDate,
    chineseDate: raw.chineseDate,
    time: raw.time,
    timeRange: raw.timeRange,
    zodiac: raw.zodiac || "",
    sign: raw.sign || "",
    soul: raw.soul || "",
    body: raw.body || "",
    earthlyBranchOfSoulPalace: raw.earthlyBranchOfSoulPalace || "",
    earthlyBranchOfBodyPalace: raw.earthlyBranchOfBodyPalace || "",
    fiveElementsClass: raw.fiveElementsClass || "",
    palaces: (raw.palaces || []).map((p, i) => transformPalace(p, i)),
    generated_at: new Date().toISOString(),
    version: "v18.0",
  };
}

/** 五行颜色映射（紫微专用） */
export function wuxingColor(wuxing: string): string {
  const map: Record<string, string> = {
    金: "#fbbf24",
    木: "#10b981",
    水: "#3b82f6",
    火: "#ef4444",
    土: "#a16207",
  };
  return map[wuxing] || "#64748b";
}

/** 主星亮度等级（决定颜色饱和度） */
export function brightnessLevel(
  brightness?: string,
): "bright" | "mutual" | "weak" | "empty" {
  if (!brightness) return "empty";
  if (brightness.includes("庙") || brightness.includes("旺")) return "bright";
  if (brightness.includes("得") || brightness.includes("利") || brightness.includes("平"))
    return "mutual";
  if (brightness.includes("不") || brightness.includes("陷")) return "weak";
  return "empty";
}