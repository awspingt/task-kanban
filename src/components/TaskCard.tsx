"use client";

import { useId, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Task, TaskUpdateInput } from "@/lib/tasks/types";
import { cn } from "@/lib/utils";
import { TaskForm } from "./TaskForm";

/** shadcn の Card と同じ見た目（article 要素として描画するためクラスを直接当てる） */
const cardClassName =
  "rounded-xl bg-card p-3 text-sm text-card-foreground shadow-xs ring-1 ring-foreground/10";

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
        className={cn(cardClassName, "shadow-sm ring-ring/40")}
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
      className={cn(
        cardClassName,
        "group/task transition-shadow hover:shadow-md hover:ring-foreground/15",
      )}
    >
      <h3 id={titleId} className="leading-snug font-medium break-words">
        {task.title}
      </h3>
      {task.description && (
        <p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">
          {task.description}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-1">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setIsEditing(true)}
          className="text-muted-foreground"
        >
          <Pencil aria-hidden="true" />
          編集
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onRequestDelete(task)}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 aria-hidden="true" />
          削除
        </Button>
      </div>
    </article>
  );
}
