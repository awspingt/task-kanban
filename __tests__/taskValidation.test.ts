import { describe, expect, it } from "vitest";
import { validateTaskInput } from "@/lib/tasks/validation";

function buildInput(overrides: { title?: string; description?: string } = {}) {
  return { title: "買い物に行く", description: "", ...overrides };
}

describe("validateTaskInput", () => {
  it("タイトルが空文字のとき、入力を求めるエラーになる", () => {
    const errors = validateTaskInput(buildInput({ title: "" }));

    expect(errors).toEqual(["タイトルを入力してください。"]);
  });

  it("タイトルが空白だけのとき、入力を求めるエラーになる", () => {
    const errors = validateTaskInput(buildInput({ title: "   　" }));

    expect(errors).toEqual(["タイトルを入力してください。"]);
  });

  it("タイトルが1文字のとき、エラーにならない", () => {
    const errors = validateTaskInput(buildInput({ title: "あ" }));

    expect(errors).toEqual([]);
  });

  it("タイトルが100文字のとき、エラーにならない", () => {
    const errors = validateTaskInput(buildInput({ title: "あ".repeat(100) }));

    expect(errors).toEqual([]);
  });

  it("タイトルが101文字のとき、文字数のエラーになる", () => {
    const errors = validateTaskInput(buildInput({ title: "あ".repeat(101) }));

    expect(errors).toEqual(["タイトルは100文字以内で入力してください。"]);
  });

  it("内容が空文字のとき、エラーにならない", () => {
    const errors = validateTaskInput(buildInput({ description: "" }));

    expect(errors).toEqual([]);
  });

  it("内容が1000文字のとき、エラーにならない", () => {
    const errors = validateTaskInput(
      buildInput({ description: "い".repeat(1000) }),
    );

    expect(errors).toEqual([]);
  });

  it("内容が1001文字のとき、文字数のエラーになる", () => {
    const errors = validateTaskInput(
      buildInput({ description: "い".repeat(1001) }),
    );

    expect(errors).toEqual(["内容は1000文字以内で入力してください。"]);
  });

  it("タイトルと内容の両方が不正なとき、両方のエラーになる", () => {
    const errors = validateTaskInput({
      title: "",
      description: "い".repeat(1001),
    });

    expect(errors).toEqual([
      "タイトルを入力してください。",
      "内容は1000文字以内で入力してください。",
    ]);
  });
});
