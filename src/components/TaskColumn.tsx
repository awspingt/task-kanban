"use client";

import { useId, useState } from "react";
import {
  taskStatusLabels,
  type Task,
  type TaskInput,
  type TaskStatus,
  type TaskUpdateInput,
} from "@/lib/tasks/types";
import { TaskCard } from "./TaskCard";
import { TaskForm } from "./TaskForm";

type TaskColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  /** 保存に成功したら true を返す */
  onCreate: (values: TaskInput, status: TaskStatus) => Promise<boolean>;
  onUpdate: (id: string, values: TaskUpdateInput) => Promise<boolean>;
  onRequestDelete: (task: Task) => void;
};

export function TaskColumn({
  status,
  tasks,
  onCreate,
  onUpdate,
  onRequestDelete,
}: TaskColumnProps) {
  const headingId = useId();
  const [isAdding, setIsAdding] = useState(false);
  const label = taskStatusLabels[status];

  async function handleCreate(values: TaskInput) {
    const succeeded = await onCreate(values, status);
    if (succeeded) setIsAdding(false);
    return succeeded;
  }

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-lg bg-zinc-100 p-3 dark:bg-zinc-900"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 id={headingId} className="font-semibold">
            {label}
          </h2>
          <span className="text-sm text-zinc-500">{tasks.length}件</span>
        </div>
        {!isAdding && (
          <button
            type="button"
            aria-label={`${label}にタスクを追加`}
            title={`${label}にタスクを追加`}
            onClick={() => setIsAdding(true)}
            className="flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            +
          </button>
        )}
      </div>

      {isAdding && (
        <div className="rounded-md border border-zinc-300 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950">
          <TaskForm
            label="タスクを追加"
            submitLabel="追加"
            onSubmit={handleCreate}
            onCancel={() => setIsAdding(false)}
          />
        </div>
      )}

      {tasks.length === 0 && !isAdding ? (
        <p className="text-sm text-zinc-500">タスクはありません</p>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdate={onUpdate}
            onRequestDelete={onRequestDelete}
          />
        ))
      )}
    </section>
  );
}
