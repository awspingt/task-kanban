import { getSupabaseEnv } from "./env";

export type ConnectionResult =
  | { ok: true; url: string }
  | { ok: false; message: string };

const timeoutMs = 5000;

/**
 * Supabase へ到達でき、API キーが受け付けられるかを確認する。
 * テーブルに依存しないよう Auth のヘルスチェックエンドポイントを使う。
 */
export async function checkSupabaseConnection(): Promise<ConnectionResult> {
  let env;
  try {
    env = getSupabaseEnv();
  } catch (error) {
    return { ok: false, message: (error as Error).message };
  }

  try {
    const response = await fetch(`${env.url}/auth/v1/health`, {
      headers: { apikey: env.publishableKey },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return {
        ok: false,
        message: `${env.url} が ${response.status} を返しました（API キーを確認してください）。`,
      };
    }

    return { ok: true, url: env.url };
  } catch (error) {
    return {
      ok: false,
      message: `${env.url} に接続できませんでした: ${(error as Error).message}`,
    };
  }
}
