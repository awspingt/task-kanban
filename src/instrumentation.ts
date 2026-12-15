/** Next.js サーバー起動時に一度だけ呼ばれ、Supabase に接続できない場合はエラーを表示する。 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { checkSupabaseConnection } = await import(
    "./lib/supabase/checkConnection"
  );
  const result = await checkSupabaseConnection();

  if (!result.ok) {
    console.error(`[supabase] 接続に失敗しました: ${result.message}`);
  }
}
