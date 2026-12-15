import { afterEach, describe, expect, it, vi } from "vitest";
import { checkSupabaseConnection } from "@/lib/supabase/checkConnection";

function setSupabaseEnv(
  overrides: { url?: string; publishableKey?: string } = {},
) {
  const env = {
    url: "https://example.supabase.co",
    publishableKey: "sb_publishable_test",
    ...overrides,
  };
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", env.url);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", env.publishableKey);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("checkSupabaseConnection", () => {
  it("ヘルスチェックが 200 を返すとき、接続成功になる", async () => {
    setSupabaseEnv();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 200 })));

    const result = await checkSupabaseConnection();

    expect(result).toEqual({ ok: true, url: "https://example.supabase.co" });
  });

  it("ヘルスチェックが 401 を返すとき、ステータスを含む失敗になる", async () => {
    setSupabaseEnv();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}", { status: 401 })));

    const result = await checkSupabaseConnection();

    expect(result).toEqual({
      ok: false,
      message: "https://example.supabase.co が 401 を返しました（API キーを確認してください）。",
    });
  });

  it("通信エラーが起きたとき、接続できなかった旨の失敗になる", async () => {
    setSupabaseEnv();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("fetch failed")));

    const result = await checkSupabaseConnection();

    expect(result).toEqual({
      ok: false,
      message: "https://example.supabase.co に接続できませんでした: fetch failed",
    });
  });

  it("URL が空文字のとき、通信せずに設定不足の失敗になる", async () => {
    setSupabaseEnv({ url: "" });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkSupabaseConnection();

    expect(result).toEqual({
      ok: false,
      message:
        "NEXT_PUBLIC_SUPABASE_URL と NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY を .env.local に設定してください。",
    });
  });

  it("キーが空文字のとき、fetch を呼ばない", async () => {
    setSupabaseEnv({ publishableKey: "" });
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await checkSupabaseConnection();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
