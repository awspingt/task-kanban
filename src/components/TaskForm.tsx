"use client";

import { useId, useState, type FormEvent } from "react";
import {
  taskStatuses,
  taskStatusLabels,
  type TaskStatus,
  type TaskUpdateInput,
} from "@/lib/tasks/types";
import {
  descriptionMaxLength,
  titleMaxLength,
  validateTaskInput,
} from "@/lib/tasks/validation";

type TaskFormProps = {
  /** フォームのアクセシブルな名前（例: タスクを追加） */
  label: string;
  submitLabel: string;
  initialValues?: TaskUpdateInput;
  /** true のときステータスの選択欄を表示する */
  showStatus?: boolean;
  /** 保存に成功したら true を返す */
  onSubmit: (values: TaskUpdateInput) => Promise<boolean>;
  onCancel?: () => void;
};

const emptyValues: TaskUpdateInput = {
  title: "",
  description: "",
  status: "todo",
};

export function TaskForm({
  label,
  submitLabel,
  initialValues = emptyValues,
  showStatus = false,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const id = useId();
  const [values, setValues] = useState<TaskUpdateInput>(initialValues);
  const [errors, setErrors] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationErrors = validateTaskInput(values);
    setErrors(validationErrors);
    if (validationErrors.length > 0) return;

    setIsSubmitting(true);
    await onSubmit(values);
    setIsSubmitting(false);
  }

  return (
    <form
      aria-label={label}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-2"
    >
      <label htmlFor={`${id}-title`} className="text-sm font-medium">
        タイトル
      </label>
      <input
        id={`${id}-title`}
        value={values.title}
        maxLength={titleMaxLength}
        onChange={(event) => setValues({ ...values, title: event.target.value })}
        className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
      />

      <label htmlFor={`${id}-description`} className="text-sm font-medium">
        説明
      </label>
      <textarea
        id={`${id}-description`}
        value={values.description}
        maxLength={descriptionMaxLength}
        rows={2}
        onChange={(event) =>
          setValues({ ...values, description: event.target.value })
        }
        className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
      />

      {showStatus && (
        <>
          <label htmlFor={`${id}-status`} className="text-sm font-medium">
            ステータス
          </label>
          <select
            id={`${id}-status`}
            value={values.status}
            onChange={(event) =>
              setValues({ ...values, status: event.target.value as TaskStatus })
            }
            className="rounded border border-zinc-300 px-2 py-1 dark:border-zinc-700 dark:bg-zinc-900"
          >
            {taskStatuses.map((status) => (
              <option key={status} value={status}>
                {taskStatusLabels[status]}
              </option>
            ))}
          </select>
        </>
      )}

      {errors.length > 0 && (
        <div role="alert" className="text-sm text-red-600">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-zinc-900 px-3 py-1 text-sm text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded border border-zinc-300 px-3 py-1 text-sm dark:border-zinc-700"
          >
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
