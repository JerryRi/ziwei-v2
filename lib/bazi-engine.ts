/**
 * 八字排盘引擎（基于 shunshi-bazi-core ^0.1.0）
 *
 * 注意：八字与紫微是两套不同体系，本项目作为"双轨解读"。
 */

import { getBaziChart } from "shunshi-bazi-core";

export interface BaziInput {
  date: string;
  hour: number;
  gender: "male" | "female";
}

export interface BaziPillar {
  ganzhi: string;
  stem: string;
  branch: string;
  nayin: string;
  wuxing: string;
}

export interface BaziChart {
  input: BaziInput;
  pillars: {
    year: BaziPillar;
    month: BaziPillar;
    day: BaziPillar;
    hour: BaziPillar;
  };
  dayMaster: string;
  zodiac: string;
  luckPillars: Array<{
    startAge: number;
    endAge: number;
    ganzhi: string;
  }>;
  generated_at: string;
  version: string;
}

/** 从 shunshi 返回结构抽取标准化四柱 */
function extractPillar(raw: any): BaziPillar {
  return {
    ganzhi: raw?.干支 || "",
    stem: raw?.天干 || "",
    branch: raw?.地支 || "",
    nayin: raw?.纳音 || "",
    wuxing: raw?.五行 || "",
  };
}

export function calculateBazi(input: BaziInput): BaziChart {
  const [year, month, day] = input.date.split("-").map(Number);
  const genderNum = input.gender === "male" ? 1 : 0;

  const raw: any = getBaziChart({
    year,
    month,
    day,
    hour: input.hour,
    gender: genderNum,
  });

  const 柱位 = raw?.八字?.柱位详细 || {};
  const 四柱 = raw?.八字?.四柱?.split(" ") || ["", "", "", ""];

  return {
    input,
    pillars: {
      year: extractPillar(柱位.年柱),
      month: extractPillar(柱位.月柱),
      day: extractPillar(柱位.日柱),
      hour: extractPillar(柱位.时柱),
    },
    dayMaster: raw?.八字?.日主 || 四柱[2]?.[0] || "",
    zodiac: raw?.八字?.生肖 || "",
    luckPillars: [], // 真实实现需要从 raw.大运 提取
    generated_at: new Date().toISOString(),
    version: "v18.0",
  };
}

/** 五行强弱分析 */
export function wuxingDistribution(chart: BaziChart): Record<string, number> {
  const count: Record<string, number> = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };
  Object.values(chart.pillars).forEach((p) => {
    // 五行可能是 "土火" 这种组合，逐一计数
    if (p.wuxing) {
      for (const c of p.wuxing) {
        if (c in count) count[c]++;
      }
    }
  });
  return count;
}

/** 喜用神（简化版） */
export function favorableElements(distribution: Record<string, number>): string[] {
  const sorted = Object.entries(distribution).sort((a, b) => a[1] - b[1]);
  return sorted.slice(0, 2).map(([k]) => k);
}