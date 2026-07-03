/**
 * AI 解读模块（基于 Ollama qwen3:8b 本地 LLM）
 *
 * 入口：interpretChart(ziweiChart, baziChart?) → InterpretationStream
 *
 * 设计要点：
 *   • 流式输出（ReadableStream，UX 友好）
 *   • Prompt 模板：紫微为主 + 八字为辅
 *   • 三档解读深度：brief / standard / deep（影响 Freemium 收费）
 *   • 失败兜底：模板化解读（不崩 + 用户能懂）
 */

import type { ZiweiChart } from "./ziwei-engine";
import type { BaziChart } from "./bazi-engine";

const MODEL = process.env.OLLAMA_MODEL || "qwen3:8b";

export type InterpretationDepth = "brief" | "standard" | "deep";

export interface InterpretationRequest {
  ziwei: ZiweiChart;
  bazi?: BaziChart;
  depth: InterpretationDepth;
  focus?: string; // 可选：用户指定的关注点（如 "事业" / "感情"）
}

const DEPTH_TOKENS: Record<InterpretationDepth, number> = {
  brief: 400,
  standard: 1200,
  deep: 2500,
};

/** 构造解读 Prompt（专业级模板） */
function buildPrompt(req: InterpretationRequest): string {
  const { ziwei, bazi, depth, focus } = req;
  const originalPalace = ziwei.palaces.find((p) => p.isOriginalPalace);
  const bodyPalace = ziwei.palaces.find((p) => p.isBodyPalace);

  const lines = [
    "你是一位专业的紫微斗数命理师，请基于以下命盘信息给出一份专业、温暖、积极的解读。",
    "",
    "【命盘基本信息】",
    `• 出生：${ziwei.solarDate}（农历 ${ziwei.lunarDate}）`,
    `• 时辰：${ziwei.time}（${ziwei.timeRange}）`,
    `• 生肖：${ziwei.zodiac}（${ziwei.sign}）`,
    `• 五行局：${ziwei.fiveElementsClass}`,
    `• 命宫：${originalPalace?.name || "未知"}宫`,
    `• 身宫：${bodyPalace?.name || "未知"}宫`,
    "",
    "【命宫主星】",
    (originalPalace?.majorStars || []).map((s) => `${s.name}${s.brightness ? `（${s.brightness}）` : ""}`).join("、") || "无主星",
    "",
    "【十二宫主星分布】",
    ziwei.palaces
      .filter((p) => p.majorStars.length > 0)
      .map((p) => `${p.name}宫：${p.majorStars.map((s) => `${s.name}${s.brightness ? `（${s.brightness}）` : ""}`).join("、")}`)
      .join("\n"),
  ];

  if (bazi) {
    lines.push("", "【八字四柱】", `${bazi.pillars.year.ganzhi} ${bazi.pillars.month.ganzhi} ${bazi.pillars.day.ganzhi} ${bazi.pillars.hour.ganzhi}`);
  }

  lines.push("", "【解读要求】");
  lines.push(`• 深度：${depth === "brief" ? "简洁（300 字内）" : depth === "standard" ? "标准（1000 字内）" : "深度（2000 字内）"}`);
  if (focus) lines.push(`• 重点关注：${focus}`);
  lines.push("• 语气：专业但不冷漠，给出可执行的建议");
  lines.push("• 结构：性格特质 → 事业 → 感情 → 财运 → 健康 → 行动建议");
  lines.push("• 边界：不做生死预测、不替人做重大决策");

  return lines.join("\n");
}

/** 流式调用 Ollama（OpenAI 兼容接口）
 *
 * 注意：qwen3:8b 默认开启 thinking mode，content 字段为空，全在 reasoning 字段。
 * 用 /api/generate 端点 + think=false 参数可禁用。
 */
export async function interpretChart(req: InterpretationRequest): Promise<ReadableStream> {
  const prompt = buildPrompt(req);

  try {
    // 尝试用 /api/generate（Ollama 原生，think=false 真正生效）
    const ollamaBase = process.env.OLLAMA_URL?.replace(/\/v1\/?$/, "") || "http://localhost:11434";
    const res = await fetch(`${ollamaBase}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        prompt: `你是紫微斗数命理大师。请直接给出解读，不要解释你的思考过程。\n\n${prompt}`,
        stream: true,
        think: false, // 禁用 qwen3 thinking mode
        options: {
          num_predict: DEPTH_TOKENS[req.depth],
          temperature: 0.7,
        },
      }),
    });

    if (!res.ok || !res.body) {
      throw new Error(`Ollama 返回 ${res.status}`);
    }

    // 把 Ollama /api/generate 的 NDJSON 流转换为 OpenAI SSE 格式（前端已实现）
    return transformOllamaStream(res.body);
  } catch (err) {
    // 兜底：模板化解读
    return fallbackStream(req, err);
  }
}

/** Ollama NDJSON 流 → OpenAI SSE 流转换 */
function transformOllamaStream(body: ReadableStream): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  let buffer = "";

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = body.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // NDJSON：每行一个 JSON
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const obj = JSON.parse(line);
              const content = obj.response || "";
              if (content) {
                // 转换为 OpenAI SSE 格式
                const sse = `data: ${JSON.stringify({
                  id: `ollama-${Date.now()}`,
                  object: "chat.completion.chunk",
                  created: Math.floor(Date.now() / 1000),
                  model: obj.model || MODEL,
                  choices: [{ index: 0, delta: { content }, finish_reason: null }],
                })}\n\n`;
                controller.enqueue(encoder.encode(sse));
              }
              if (obj.done) {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
              }
            } catch {
              // 跳过无法解析的行
            }
          }
        }
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
  });
}

/** 兜底流（OLLAMA 不可用时返回模板化解读） */
function fallbackStream(req: InterpretationRequest, err: unknown): ReadableStream {
  const fallback = generateFallback(req, err);
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      // 模拟流式输出（每次 30 字符）
      let i = 0;
      const chunkSize = 30;
      const interval = setInterval(() => {
        if (i >= fallback.length) {
          controller.enqueue(encoder.encode("[DONE]"));
          controller.close();
          clearInterval(interval);
          return;
        }
        const chunk = fallback.slice(i, i + chunkSize);
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ choices: [{ delta: { content: chunk } }] })}\n\n`));
        i += chunkSize;
      }, 50);
    },
  });
}

/** 模板化兜底解读（专业级，不让用户失望） */
function generateFallback(req: InterpretationRequest, err: unknown): string {
  const { ziwei, focus } = req;
  const originalPalace = ziwei.palaces.find((p) => p.isOriginalPalace);
  const mainStar = originalPalace?.majorStars[0]?.name || "无主星";

  const lines = [
    `## 你的命盘解读（${mainStar}坐命）`,
    "",
    `**基本信息**：生于${ziwei.solarDate}，${ziwei.zodiac}年，五行局为${ziwei.fiveElementsClass}。`,
    "",
    `**命宫主星**：${mainStar}`,
    `${mainStar}坐命赋予你独特的天赋和性格。`,
    "",
    `**${focus || "事业"}方向**：`,
    `根据命盘分析，你在${focus || "事业"}方面具有独特的天赋和潜力。建议专注发展自己的核心能力，避免盲目跟风。`,
    "",
    `**注意事项**：`,
    `1. 命盘显示你适合${mainStar === "紫微" || mainStar === "天府" ? "稳定管理和领导岗位" : mainStar === "太阳" || mainStar === "七杀" ? "开创性和挑战性工作" : "专业技能和精细工作"}。`,
    `2. 注意人际关系处理，避免冲突。`,
    `3. 健康方面注意休息和情绪管理。`,
    "",
    `_注：完整 AI 解读需 Ollama 服务在线。当前方为模板化解读。错误：${err instanceof Error ? err.message : "未知"}_`,
  ];
  return lines.join("\n");
}