/**
 * Supabase Client（Server / Client / Admin 三种）
 *
 * 环境变量：
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY (admin only)
 */

import { createBrowserSupabase as createBrowserSupabaseClient } from "./supabase-browser";
import { createServerSupabase as createServerSupabaseClient } from "./supabase-server";
import { createAdminSupabase as createAdminSupabaseClient } from "./supabase-admin";

/**
 * @deprecated 用 supabase-browser / supabase-server / supabase-admin 替代
 * 保留以兼容旧代码
 */
const _createBrowserSupabase = createBrowserSupabaseClient;
const _createServerSupabase = createServerSupabaseClient;
const _createAdminSupabase = createAdminSupabaseClient;

export {
  _createBrowserSupabase as createBrowserSupabase,
  _createServerSupabase as createServerSupabase,
  _createAdminSupabase as createAdminSupabase,
};

export const SCHEMA_SQL = `<<SQL
-- 实际 SQL 在 supabase/schema.sql
-- 这里只是占位避免 runtime 引用错误
SELECT 1;
SQL`;