"use client";

import { useId, useState } from "react";
import type { Task, TaskUpdateInput } from "@/lib/tasks/types";
import { TaskForm } from "./TaskForm";

type TaskCardProps = {
  task: Task;
  /** 保存に成功したら true を返す */
  onUpdate: (id: string, values: TaskUpdateInput) => Promise<boolean>;
  onRequestDelete: (task: Task) => void;
};

export function TaskCard({ task, onUpdate, onRequestDelete }: TaskCardProps) {
  const titleId = useId();
  const [isEditing, setIsEditing] = useState(false);

  async function handleSubmit(values: TaskUpdateInput) {
    const succeeded = await onUpdate(task.id, values);
    if (succeeded) setIsEditing(false);
    return succeeded;
  }

  if (isEditing) {
    return (
      <article
        aria-label={task.title}
        className="rounded-md border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950"
      >
        <TaskForm
          label="タスクを編集"
          submitLabel="保存"
          showStatus
          initialValues={{
            title: task.title,
            description: task.description,
            status: task.status,
          }}
          onSubmit={handleSubmit}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article
      aria-labelledby={titleId}
      className="rounded-md border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
    >
      <h3 id={titleId} className="font-medium break-words">
        {task.title}
      </h3>
      {task.description && (
        <p className="mt-1 text-sm whitespace-pre-wrap break-words text-zinc-600 dark:text-zinc-400">
          {task.description}
        </p>
      )}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded border border-zinc-300 px-2 py-0.5 text-xs dark:border-zinc-700"
        >
          編集
        </button>
        <button
          type="button"
          onClick={() => onRequestDelete(task)}
          className="rounded border border-red-300 px-2 py-0.5 text-xs text-red-600"
        >
          削除
        </button>
      </div>
    </article>
  );
}
