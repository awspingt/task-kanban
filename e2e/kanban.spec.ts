import { expect, test, type Locator, type Page } from "@playwright/test";

// このテストは実際の Supabase の DB を書き換える。
// 作ったタスクは最後に削除し、失敗したときも afterEach でこのタイトルのタスクだけを消す。
const createdTitle = "E2Eテスト用タスク";
const updatedTitle = "E2Eテスト用タスク（更新済み）";
const doneTitle = "E2E完了タスク";
const testTitles = [createdTitle, updatedTitle, doneTitle];

const columnNames = ["未着手", "進行中", "完了"] as const;
type ColumnName = (typeof columnNames)[number];

function column(page: Page, name: ColumnName): Locator {
  return page.getByRole("region", { name });
}

function card(scope: Page | Locator, title: string): Locator {
  return scope.getByRole("article", { name: title, exact: true });
}

async function openBoard(page: Page): Promise<void> {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: "タスクカンバン" }),
  ).toBeVisible();
  // 一覧の読み込みが終わると列が表示される
  for (const name of columnNames) {
    await expect(column(page, name)).toBeVisible();
  }
}

async function expectTaskCount(
  page: Page,
  name: ColumnName,
  count: number,
): Promise<void> {
  await expect(
    column(page, name).getByText(`${count}件`, { exact: true }),
  ).toBeVisible();
}

async function deleteTask(page: Page, title: string): Promise<void> {
  const cards = card(page, title);
  const before = await cards.count();

  await cards.first().getByRole("button", { name: "削除", exact: true }).click();
  const dialog = page.getByRole("alertdialog", {
    name: "タスクを削除しますか？",
  });
  await expect(dialog).toContainText(`「${title}」を削除します。`);
  await dialog.getByRole("button", { name: "削除する", exact: true }).click();

  await expect(cards).toHaveCount(before - 1);
}

test.beforeEach(async ({ page }) => {
  // ほかの人のデータを巻き込まないよう、全列が 0件のときだけ始める
  await openBoard(page);
  for (const name of columnNames) {
    await expectTaskCount(page, name, 0);
  }
});

test.afterEach(async ({ page }) => {
  // 途中で失敗しても、このテストで作ったタイトルのタスクだけを消す
  await openBoard(page);
  for (const title of testTitles) {
    while ((await card(page, title).count()) > 0) {
      await deleteTask(page, title);
    }
  }
});

test("未着手に追加したタスクを編集で進行中に移し、完了にも追加したとき、再読み込み後も残り、削除すると全列 0件に戻る", async ({
  page,
}) => {
  const consoleProblems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      consoleProblems.push(`[${message.type()}] ${message.text()}`);
    }
  });
  const todo = column(page, "未着手");
  const doing = column(page, "進行中");
  const done = column(page, "完了");

  await test.step("1. 未着手にタスクを追加する", async () => {
    await page.getByRole("button", { name: "未着手にタスクを追加" }).click();
    const form = todo.getByRole("form", { name: "タスクを追加" });
    await form.getByLabel("タイトル").fill(createdTitle);
    await form.getByLabel("説明").fill("Playwright で追加したタスク");
    await form.getByRole("button", { name: "追加", exact: true }).click();

    await expectTaskCount(page, "未着手", 1);
    await expect(card(todo, createdTitle)).toContainText(
      "Playwright で追加したタスク",
    );
    await expect(form).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "未着手にタスクを追加" }),
    ).toBeVisible();
  });

  await test.step("2. 編集して進行中へ移動する", async () => {
    await card(todo, createdTitle)
      .getByRole("button", { name: "編集", exact: true })
      .click();
    const form = todo.getByRole("form", { name: "タスクを編集" });
    await expect(form.getByLabel("タイトル")).toHaveValue(createdTitle);
    await expect(form.getByLabel("ステータス")).toHaveValue("todo");

    await form.getByLabel("タイトル").fill(updatedTitle);
    await form.getByLabel("説明").fill("編集して進行中に移動");
    await form.getByLabel("ステータス").selectOption({ label: "進行中" });
    await form.getByRole("button", { name: "保存", exact: true }).click();

    await expectTaskCount(page, "未着手", 0);
    await expect(todo.getByText("タスクはありません")).toBeVisible();
    await expectTaskCount(page, "進行中", 1);
    await expect(card(doing, updatedTitle)).toContainText(
      "編集して進行中に移動",
    );
  });

  await test.step("3. 完了にタスクを追加する", async () => {
    await page.getByRole("button", { name: "完了にタスクを追加" }).click();
    const form = done.getByRole("form", { name: "タスクを追加" });
    await form.getByLabel("タイトル").fill(doneTitle);
    await form.getByLabel("説明").fill("完了列に直接追加");
    await form.getByRole("button", { name: "追加", exact: true }).click();

    await expectTaskCount(page, "完了", 1);
    await expect(card(done, doneTitle)).toContainText("完了列に直接追加");
  });

  await test.step("4. 再読み込みしても残っている", async () => {
    await openBoard(page);

    await expectTaskCount(page, "未着手", 0);
    await expectTaskCount(page, "進行中", 1);
    await expect(card(doing, updatedTitle)).toBeVisible();
    await expectTaskCount(page, "完了", 1);
    await expect(card(done, doneTitle)).toBeVisible();
  });

  await test.step("5. 全部削除すると全列 0件に戻る", async () => {
    await deleteTask(page, updatedTitle);
    await expectTaskCount(page, "進行中", 0);
    await deleteTask(page, doneTitle);
    await expectTaskCount(page, "完了", 0);

    await openBoard(page);
    for (const name of columnNames) {
      await expectTaskCount(page, name, 0);
    }
  });

  await test.step("6. コンソールにエラー・警告が出ていない", async () => {
    expect(consoleProblems).toEqual([]);
  });
});
