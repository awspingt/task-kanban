import { vi } from "vitest";
import type { Task } from "@/lib/tasks/types";

type Method = "GET" | "POST" | "PATCH" | "DELETE";

type RecordedRequest = { method: Method; url: URL; body: unknown };

type FakeSupabaseOptions = {
  /** サーバーに最初から保存されているタスク */
  tasks?: Task[];
  /** 500 エラーを返す HTTP メソッド */
  failingMethods?: Method[];
};

/** テスト用のタスクを生成する。必要な値だけ上書きして使う。 */
export function buildTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    title: "テスト用タスク",
    description: "",
    status: "todo",
    created_at: "2026-12-15T00:00:00.000Z",
    updated_at: "2026-12-15T00:00:00.000Z",
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/**
 * Supabase の REST API（/rest/v1/tasks）を模した fetch に差し替える。
 * 外部との境界である HTTP 通信だけを置き換え、supabase-js 自体は本物を使う。
 */
export function setupFakeSupabase({
  tasks = [],
  failingMethods = [],
}: FakeSupabaseOptions = {}) {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");

  let rows = [...tasks];
  let createdCount = 0;
  const requests: RecordedRequest[] = [];

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const method = (init?.method ?? "GET").toUpperCase() as Method;

      if (!url.pathname.startsWith("/rest/v1/tasks")) {
        return jsonResponse({ message: "not found" }, 404);
      }
      const body: unknown = init?.body ? JSON.parse(String(init.body)) : null;
      requests.push({ method, url, body });

      if (failingMethods.includes(method)) {
        return jsonResponse({ message: "internal server error" }, 500);
      }

      const wantsSingle = new Headers(init?.headers)
        .get("Accept")
        ?.includes("vnd.pgrst.object");
      const id = url.searchParams.get("id")?.replace(/^eq\./, "");
      const values = (Array.isArray(body) ? body[0] : body) as Partial<Task>;

      switch (method) {
        case "GET":
          return jsonResponse(rows);
        case "POST": {
          createdCount += 1;
          const row = buildTask({
            id: `created-${createdCount}`,
            created_at: "2026-12-16T00:00:00.000Z",
            updated_at: "2026-12-16T00:00:00.000Z",
            ...values,
          });
          rows = [...rows, row];
          return jsonResponse(wantsSingle ? row : [row], 201);
        }
        case "PATCH": {
          const current = rows.find((row) => row.id === id);
          if (!current) return jsonResponse({ message: "not found" }, 406);
          const updated = { ...current, ...values };
          rows = rows.map((row) => (row.id === id ? updated : row));
          return jsonResponse(wantsSingle ? updated : [updated]);
        }
        case "DELETE":
          rows = rows.filter((row) => row.id !== id);
          return new Response(null, { status: 204 });
      }
    },
  );

  vi.stubGlobal("fetch", fetchMock);

  return {
    /** 送信されたリクエストのうち、指定したメソッドのもの */
    requestsOf: (method: Method) =>
      requests.filter((request) => request.method === method),
  };
}
