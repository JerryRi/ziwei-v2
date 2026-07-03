"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="zh-CN">
      <body>
        <main className="container flex flex-col items-center gap-6 py-32 text-center">
          <h1 className="text-2xl font-semibold">出了点问题</h1>
          <p className="text-muted-foreground">应用遇到错误，请刷新页面重试</p>
          <button onClick={reset} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90">
            重试
          </button>
        </main>
      </body>
    </html>
  );
}