/**
 * Sentry 异常监控配置
 *
 * 部署时设置环境变量：
 *   SENTRY_DSN
 *   NEXT_PUBLIC_SENTRY_DSN
 */

export function captureError(err: Error, context?: Record<string, any>) {
  if (typeof window !== "undefined" && (window as any).Sentry) {
    (window as any).Sentry.captureException(err, { extra: context });
  }
}