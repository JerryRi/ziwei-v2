"use client";

import { createBrowserClient } from "@supabase/ssr";

/** 浏览器端 Supabase Client（用于 React 组件） */
export function createBrowserSupabase() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  );
}