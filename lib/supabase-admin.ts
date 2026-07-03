import { createClient } from "@supabase/supabase-js";

/** Admin Supabase Client（service_role，绕过 RLS，**绝对不能暴露到前端**） */
export function createAdminSupabase() {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!serviceKey) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY 未配置");
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    serviceKey,
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}