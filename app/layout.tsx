import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ErrorBoundary } from "@/components/ui/skeleton";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "紫微知道 ZiweiKnows — AI 紫微斗数专业解读",
  description: "专业级 AI 紫微斗数排盘与解读。基于东方传统命理，给你精准的人生洞察。",
  keywords: ["紫微斗数", "命理", "排盘", "AI 解读", "紫微知道"],
  authors: [{ name: "ZiweiKnows" }],
  openGraph: {
    title: "紫微知道 — AI 紫微斗数专业解读",
    description: "专业级 AI 紫微斗数排盘与解读",
    type: "website",
    locale: "zh_CN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className={inter.className}>
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}