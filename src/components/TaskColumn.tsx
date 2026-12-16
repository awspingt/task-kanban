"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  taskStatusLabels,
  type Task,
  type TaskInput,
  type TaskStatus,
  type TaskUpdateInput,
} from "@/lib/tasks/types";
import { cn } from "@/lib/utils";
import { TaskCard } from "./TaskCard";
import { TaskForm } from "./TaskForm";

/** 列ごとの差し色（見出しのドットと上端のライン） */
const statusAccents: Record<TaskStatus, { dot: string; bar: string }> = {
  todo: { dot: "bg-zinc-400", bar: "before:bg-zinc-400" },
  in_progress: { dot: "bg-sky-500", bar: "before:bg-sky-500" },
  done: { dot: "bg-emerald-500", bar: "before:bg-emerald-500" },
};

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
  const accent = statusAccents[status];

  async function handleCreate(values: TaskInput) {
    const succeeded = await onCreate(values, status);
    if (succeeded) setIsAdding(false);
    return succeeded;
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "relative flex flex-col gap-3 overflow-hidden rounded-xl border bg-muted/60 p-3 pt-4",
        "before:absolute before:inset-x-0 before:top-0 before:h-1",
        accent.bar,
      )}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <span
            className={cn("size-2 rounded-full", accent.dot)}
            aria-hidden="true"
          />
          <h2 id={headingId} className="text-sm font-semibold">
            {label}
          </h2>
          <Badge variant="secondary" className="bg-background tabular-nums">
            {tasks.length}件
          </Badge>
        </div>
        {!isAdding && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`${label}にタスクを追加`}
            title={`${label}にタスクを追加`}
            onClick={() => setIsAdding(true)}
            className="text-muted-foreground hover:bg-background"
          >
            <Plus aria-hidden="true" />
          </Button>
        )}
      </div>

      {isAdding && (
        <Card size="sm" className="shadow-sm">
          <CardContent>
            <TaskForm
              label="タスクを追加"
              submitLabel="追加"
              onSubmit={handleCreate}
              onCancel={() => setIsAdding(false)}
            />
          </CardContent>
        </Card>
      )}

      {tasks.length === 0 && !isAdding ? (
        <p className="rounded-lg border border-dashed border-foreground/15 px-3 py-8 text-center text-sm text-muted-foreground">
          タスクはありません
        </p>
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
