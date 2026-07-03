import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container flex flex-col items-center justify-center gap-6 py-32 text-center">
      <p className="text-6xl font-bold text-muted-foreground">404</p>
      <h1 className="text-2xl font-semibold">页面不存在</h1>
      <p className="text-muted-foreground">你访问的页面可能已被移动或不存在</p>
      <Link href="/" className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90">
        返回首页
      </Link>
    </main>
  );
}