import type { TaskInput } from "./types";

/** DB の check 制約と同じ上限 */
export const titleMaxLength = 100;
export const descriptionMaxLength = 1000;

/** Postgres の char_length と同じく、サロゲートペアを1文字として数える */
function countChars(value: string): number {
  return [...value].length;
}

/** 前後の空白を取り除いた入力値を返す */
export function normalizeTaskInput(input: TaskInput): TaskInput {
  return { title: input.title.trim(), description: input.description.trim() };
}

/** 入力値を検証し、エラーメッセージの一覧を返す（問題がなければ空配列） */
export function validateTaskInput(input: TaskInput): string[] {
  const { title, description } = normalizeTaskInput(input);
  const errors: string[] = [];

  if (countChars(title) === 0) {
    errors.push("タイトルを入力してください。");
  } else if (countChars(title) > titleMaxLength) {
    errors.push(`タイトルは${titleMaxLength}文字以内で入力してください。`);
  }

  if (countChars(description) > descriptionMaxLength) {
    errors.push(`説明は${descriptionMaxLength}文字以内で入力してください。`);
  }

  return errors;
}
