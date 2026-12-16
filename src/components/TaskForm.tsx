"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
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
  const hasErrors = errors.length > 0;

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
      className="flex flex-col gap-3"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-title`}>タイトル</Label>
        <Input
          id={`${id}-title`}
          value={values.title}
          maxLength={titleMaxLength}
          placeholder="例: 企画書を書く"
          aria-invalid={hasErrors || undefined}
          onChange={(event) =>
            setValues({ ...values, title: event.target.value })
          }
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-description`}>説明</Label>
        <Textarea
          id={`${id}-description`}
          value={values.description}
          maxLength={descriptionMaxLength}
          rows={2}
          placeholder="任意"
          onChange={(event) =>
            setValues({ ...values, description: event.target.value })
          }
        />
      </div>

      {showStatus && (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-status`}>ステータス</Label>
          <NativeSelect
            id={`${id}-status`}
            className="w-full"
            value={values.status}
            onChange={(event) =>
              setValues({ ...values, status: event.target.value as TaskStatus })
            }
          >
            {taskStatuses.map((status) => (
              <NativeSelectOption key={status} value={status}>
                {taskStatusLabels[status]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      )}

      {hasErrors && (
        <div role="alert" className="text-sm text-destructive">
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            キャンセル
          </Button>
        )}
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
