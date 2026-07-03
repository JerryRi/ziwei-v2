import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 合并 Tailwind className，处理冲突 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 格式化日期（中文） */
export function formatDateCN(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" });
}

/** 五行颜色映射 */
export function wuxingColor(wuxing: "jin" | "mu" | "shui" | "huo" | "tu"): string {
  const map = { jin: "#fbbf24", mu: "#10b981", shui: "#3b82f6", huo: "#ef4444", tu: "#a16207" };
  return map[wuxing];
}

/** 节流 */
export function throttle<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let last = 0;
  return ((...args: any[]) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  }) as T;
}