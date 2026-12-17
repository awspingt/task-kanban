import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { TaskBoard } from "@/components/TaskBoard";
import type { TaskStatus } from "@/lib/tasks/types";
import { buildTask, setupFakeSupabase } from "./helpers/fakeSupabase";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** ボードを描画し、一覧の読み込みが終わるまで待つ */
async function renderBoard() {
  const user = userEvent.setup();
  render(<TaskBoard />);
  await screen.findByRole("region", { name: "未着手" });
  return { user };
}

function column(name: ColumnName) {
  return screen.getByRole("region", { name });
}

type ColumnName = "未着手" | "進行中" | "完了";

/** 列の「＋」ボタンを押し、その列に開いた追加フォームを返す */
async function openAddForm(user: UserEvent, columnName: ColumnName) {
  await user.click(
    within(column(columnName)).getByRole("button", {
      name: `${columnName}にタスクを追加`,
    }),
  );
  return within(column(columnName)).getByRole("form", {
    name: "タスクを追加",
  });
}

describe("TaskBoard 一覧表示", () => {
  it("タスクがあるとき、ステータスに対応する列に表示される", async () => {
    setupFakeSupabase({
      tasks: [
        buildTask({ id: "1", title: "企画書を書く", status: "todo" }),
        buildTask({ id: "2", title: "デザインを作る", status: "in_progress" }),
        buildTask({ id: "3", title: "環境を構築する", status: "done" }),
      ],
    });

    await renderBoard();

    expect(
      within(column("未着手")).getByRole("article", { name: "企画書を書く" }),
    ).toBeDefined();
    expect(
      within(column("進行中")).getByRole("article", { name: "デザインを作る" }),
    ).toBeDefined();
    expect(
      within(column("完了")).getByRole("article", { name: "環境を構築する" }),
    ).toBeDefined();
  });

  it("タスクが0件のとき、すべての列に「タスクはありません」と表示される", async () => {
    setupFakeSupabase({ tasks: [] });

    await renderBoard();

    expect(screen.getAllByText("タスクはありません")).toHaveLength(3);
  });

  it("一覧の取得に失敗したとき、エラーメッセージが表示される", async () => {
    setupFakeSupabase({ failingMethods: ["GET"] });

    render(<TaskBoard />);

    expect((await screen.findByRole("alert")).textContent).toBe(
      "タスクの取得に失敗しました。",
    );
  });
});

describe("TaskBoard タスクの追加", () => {
  it("初期表示のとき、追加フォームは閉じている", async () => {
    setupFakeSupabase({ tasks: [] });

    await renderBoard();

    expect(screen.queryByRole("form", { name: "タスクを追加" })).toBeNull();
  });

  it("未着手の列の＋ボタンを押したとき、その列の中に追加フォームが開く", async () => {
    setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    await user.click(
      within(column("未着手")).getByRole("button", {
        name: "未着手にタスクを追加",
      }),
    );

    expect(
      within(column("未着手")).getByRole("form", { name: "タスクを追加" }),
    ).toBeDefined();
  });

  it("追加フォームを開いたとき、内容の入力欄が表示される", async () => {
    setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "未着手");

    expect(within(form).getByLabelText("内容")).toBeDefined();
  });

  it.each<{ columnName: ColumnName }>([
    { columnName: "未着手" },
    { columnName: "進行中" },
    { columnName: "完了" },
  ])(
    "$columnNameの列から追加したとき、$columnNameの列に表示される",
    async ({ columnName }) => {
      setupFakeSupabase({ tasks: [] });
      const { user } = await renderBoard();

      const form = await openAddForm(user, columnName);
      await user.type(within(form).getByLabelText("タイトル"), "テストを書く");
      await user.click(within(form).getByRole("button", { name: "追加" }));

      expect(
        await within(column(columnName)).findByRole("article", {
          name: "テストを書く",
        }),
      ).toBeDefined();
    },
  );

  it("進行中の列から追加したとき、ステータスを進行中として送信する", async () => {
    const fake = setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "進行中");
    await user.type(within(form).getByLabelText("タイトル"), "テストを書く");
    await user.click(within(form).getByRole("button", { name: "追加" }));
    await within(column("進行中")).findByRole("article", {
      name: "テストを書く",
    });

    expect(fake.requestsOf("POST")[0].body).toEqual({
      title: "テストを書く",
      description: "",
      status: "in_progress",
    });
  });

  it("追加に成功したとき、追加フォームが閉じる", async () => {
    setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "未着手");
    await user.type(within(form).getByLabelText("タイトル"), "テストを書く");
    await user.click(within(form).getByRole("button", { name: "追加" }));
    await within(column("未着手")).findByRole("article", {
      name: "テストを書く",
    });

    expect(screen.queryByRole("form", { name: "タスクを追加" })).toBeNull();
  });

  it("追加をキャンセルしたとき、フォームが閉じ送信されない", async () => {
    const fake = setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "未着手");
    await user.type(within(form).getByLabelText("タイトル"), "テストを書く");
    await user.click(within(form).getByRole("button", { name: "キャンセル" }));

    expect(screen.queryByRole("form", { name: "タスクを追加" })).toBeNull();
    expect(fake.requestsOf("POST")).toHaveLength(0);
  });

  it("タイトルが空のまま追加したとき、エラーが表示され送信されない", async () => {
    const fake = setupFakeSupabase({ tasks: [] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "未着手");
    await user.click(within(form).getByRole("button", { name: "追加" }));

    expect(within(form).getByRole("alert").textContent).toBe(
      "タイトルを入力してください。",
    );
    expect(fake.requestsOf("POST")).toHaveLength(0);
  });

  it("追加に失敗したとき、エラーが表示され一覧に増えない", async () => {
    setupFakeSupabase({ tasks: [], failingMethods: ["POST"] });
    const { user } = await renderBoard();

    const form = await openAddForm(user, "未着手");
    await user.type(within(form).getByLabelText("タイトル"), "テストを書く");
    await user.click(within(form).getByRole("button", { name: "追加" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "タスクの追加に失敗しました。",
    );
    expect(screen.queryByRole("article", { name: "テストを書く" })).toBeNull();
  });
});

describe("TaskBoard タスクの編集", () => {
  it("タイトルを変更して保存したとき、カードの表示が更新される", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "古いタイトル" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "古いタイトル" });
    await user.click(within(card).getByRole("button", { name: "編集" }));
    const editForm = screen.getByRole("form", { name: "タスクを編集" });
    const titleInput = within(editForm).getByLabelText("タイトル");
    await user.clear(titleInput);
    await user.type(titleInput, "新しいタイトル");
    await user.click(within(editForm).getByRole("button", { name: "保存" }));

    expect(
      await screen.findByRole("article", { name: "新しいタイトル" }),
    ).toBeDefined();
    expect(screen.queryByRole("article", { name: "古いタイトル" })).toBeNull();
  });

  it.each<{
    from: TaskStatus;
    fromLabel: "未着手" | "進行中" | "完了";
    toLabel: "未着手" | "進行中" | "完了";
  }>([
    { from: "todo", fromLabel: "未着手", toLabel: "進行中" },
    { from: "in_progress", fromLabel: "進行中", toLabel: "完了" },
    { from: "done", fromLabel: "完了", toLabel: "未着手" },
  ])(
    "ステータスを$fromLabelから$toLabelに変更したとき、$toLabelの列に移動する",
    async ({ from, fromLabel, toLabel }) => {
      setupFakeSupabase({
        tasks: [buildTask({ id: "1", title: "移動するタスク", status: from })],
      });
      const { user } = await renderBoard();

      const card = within(column(fromLabel)).getByRole("article", {
        name: "移動するタスク",
      });
      await user.click(within(card).getByRole("button", { name: "編集" }));
      const editForm = screen.getByRole("form", { name: "タスクを編集" });
      await user.selectOptions(
        within(editForm).getByLabelText("ステータス"),
        toLabel,
      );
      await user.click(within(editForm).getByRole("button", { name: "保存" }));

      expect(
        await within(column(toLabel)).findByRole("article", {
          name: "移動するタスク",
        }),
      ).toBeDefined();
      expect(
        within(column(fromLabel)).queryByRole("article", {
          name: "移動するタスク",
        }),
      ).toBeNull();
    },
  );

  it("ステータスの選択肢は、未着手・進行中・完了の3つだけになる", async () => {
    setupFakeSupabase({ tasks: [buildTask({ id: "1", title: "タスク" })] });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "タスク" });
    await user.click(within(card).getByRole("button", { name: "編集" }));
    const select = within(
      screen.getByRole("form", { name: "タスクを編集" }),
    ).getByLabelText("ステータス");

    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["未着手", "進行中", "完了"]);
  });

  it("編集をキャンセルしたとき、変更が破棄され元の表示に戻る", async () => {
    const fake = setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "元のタイトル" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "元のタイトル" });
    await user.click(within(card).getByRole("button", { name: "編集" }));
    const editForm = screen.getByRole("form", { name: "タスクを編集" });
    await user.type(within(editForm).getByLabelText("タイトル"), "変更");
    await user.click(
      within(editForm).getByRole("button", { name: "キャンセル" }),
    );

    expect(screen.getByRole("article", { name: "元のタイトル" })).toBeDefined();
    expect(fake.requestsOf("PATCH")).toHaveLength(0);
  });

  it("タイトルを空にして保存したとき、エラーが表示され送信されない", async () => {
    const fake = setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "タスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "タスク" });
    await user.click(within(card).getByRole("button", { name: "編集" }));
    const editForm = screen.getByRole("form", { name: "タスクを編集" });
    await user.clear(within(editForm).getByLabelText("タイトル"));
    await user.click(within(editForm).getByRole("button", { name: "保存" }));

    expect(within(editForm).getByRole("alert").textContent).toBe(
      "タイトルを入力してください。",
    );
    expect(fake.requestsOf("PATCH")).toHaveLength(0);
  });

  it("更新に失敗したとき、エラーが表示され元の列に残る", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "タスク", status: "todo" })],
      failingMethods: ["PATCH"],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "タスク" });
    await user.click(within(card).getByRole("button", { name: "編集" }));
    const editForm = screen.getByRole("form", { name: "タスクを編集" });
    await user.selectOptions(
      within(editForm).getByLabelText("ステータス"),
      "完了",
    );
    await user.click(within(editForm).getByRole("button", { name: "保存" }));

    expect((await screen.findByRole("alert")).textContent).toBe(
      "タスクの更新に失敗しました。",
    );
    expect(
      within(column("完了")).queryByRole("article", { name: "タスク" }),
    ).toBeNull();
  });
});

describe("TaskBoard タスクの削除", () => {
  it("削除ボタンを押したとき、確認ダイアログが表示される", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "削除するタスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "削除するタスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));

    const dialog = screen.getByRole("alertdialog", {
      name: "タスクを削除しますか？",
    });
    expect(within(dialog).getByText(/削除するタスク/)).toBeDefined();
  });

  it("確認ダイアログで「削除する」を押したとき、一覧から消える", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "削除するタスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "削除するタスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "削除する",
      }),
    );

    expect(
      await screen.findAllByText("タスクはありません"),
    ).toHaveLength(3);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("確認ダイアログでキャンセルしたとき、タスクが残り削除は送信されない", async () => {
    const fake = setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "残すタスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "残すタスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "キャンセル",
      }),
    );

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("article", { name: "残すタスク" })).toBeDefined();
    expect(fake.requestsOf("DELETE")).toHaveLength(0);
  });

  it("確認ダイアログを開いたとき、キャンセルボタンにフォーカスが当たる", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "タスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "タスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));

    const cancelButton = await within(
      screen.getByRole("alertdialog"),
    ).findByRole("button", { name: "キャンセル" });
    await vi.waitFor(() => expect(document.activeElement).toBe(cancelButton));
  });

  it("確認ダイアログで Esc キーを押したとき、ダイアログが閉じタスクが残る", async () => {
    const fake = setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "残すタスク" })],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "残すタスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("article", { name: "残すタスク" })).toBeDefined();
    expect(fake.requestsOf("DELETE")).toHaveLength(0);
  });

  it("削除に失敗したとき、エラーが表示されタスクが残る", async () => {
    setupFakeSupabase({
      tasks: [buildTask({ id: "1", title: "残るタスク" })],
      failingMethods: ["DELETE"],
    });
    const { user } = await renderBoard();

    const card = screen.getByRole("article", { name: "残るタスク" });
    await user.click(within(card).getByRole("button", { name: "削除" }));
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "削除する",
      }),
    );

    expect((await screen.findByRole("alert")).textContent).toBe(
      "タスクの削除に失敗しました。",
    );
    expect(screen.getByRole("article", { name: "残るタスク" })).toBeDefined();
  });
});
