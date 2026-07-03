"use client";

import posthog from "posthog-js";
import { PostHogProvider as Provider } from "posthog-js/react";
import { useEffect } from "react";

const POSTHOG_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY || "";
const POSTHOG_HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://app.posthog.com";

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window !== "undefined" && POSTHOG_KEY && !posthog.__loaded) {
      posthog.init(POSTHOG_KEY, {
        api_host: POSTHOG_HOST,
        capture_pageview: true,
        capture_pageleave: true,
        autocapture: true,
      });
    }
  }, []);

  if (!POSTHOG_KEY) return <>{children}</>;
  return <Provider client={posthog}>{children}</Provider>;
}

/** 业务事件埋点工具 */
export const analytics = {
  track: (event: string, props?: Record<string, any>) => {
    if (typeof window !== "undefined" && posthog.__loaded) {
      posthog.capture(event, props);
    }
  },
  identify: (userId: string, props?: Record<string, any>) => {
    if (typeof window !== "undefined" && posthog.__loaded) {
      posthog.identify(userId, props);
    }
  },
  // 业务事件
  EVENTS: {
    BIRTH_INPUT_SUBMIT: "birth_input_submit",
    CHART_VIEWED: "chart_viewed",
    INTERPRET_STARTED: "interpret_started",
    INTERPRET_COMPLETED: "interpret_completed",
    PAYMENT_INITIATED: "payment_initiated",
    PAYMENT_COMPLETED: "payment_completed",
    SHARE_CLICKED: "share_clicked",
  },
} as const;