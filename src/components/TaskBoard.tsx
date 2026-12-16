"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleAlert, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  createTask,
  deleteTask,
  fetchTasks,
  updateTask,
} from "@/lib/tasks/taskApi";
import {
  taskStatuses,
  type Task,
  type TaskInput,
  type TaskStatus,
  type TaskUpdateInput,
} from "@/lib/tasks/types";
import { ConfirmDialog } from "./ConfirmDialog";
import { TaskColumn } from "./TaskColumn";

type LoadState = "loading" | "ready" | "error";

function errorMessageOf(error: unknown): string {
  return error instanceof Error ? error.message : "エラーが発生しました。";
}

export function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetchTasks()
      .then((fetched) => {
        if (ignore) return;
        setTasks(fetched);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (ignore) return;
        setErrorMessage(errorMessageOf(error));
        setLoadState("error");
      });
    return () => {
      ignore = true;
    };
  }, []);

  async function handleCreate(values: TaskInput, status: TaskStatus) {
    try {
      const created = await createTask(values, status);
      setTasks((current) => [...current, created]);
      setErrorMessage(null);
      return true;
    } catch (error) {
      setErrorMessage(errorMessageOf(error));
      return false;
    }
  }

  async function handleUpdate(id: string, values: TaskUpdateInput) {
    try {
      const updated = await updateTask(id, values);
      setTasks((current) =>
        current.map((task) => (task.id === id ? updated : task)),
      );
      setErrorMessage(null);
      return true;
    } catch (error) {
      setErrorMessage(errorMessageOf(error));
      return false;
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteTask(deleteTarget.id);
      setTasks((current) =>
        current.filter((task) => task.id !== deleteTarget.id),
      );
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(errorMessageOf(error));
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }

  const handleCancelDelete = useCallback(() => setDeleteTarget(null), []);

  if (loadState === "loading") {
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        読み込み中…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {errorMessage && (
        <Alert variant="destructive" className="border-destructive/30">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {loadState === "ready" && (
        <div className="grid items-start gap-4 md:grid-cols-3">
          {taskStatuses.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              onCreate={handleCreate}
              onUpdate={handleUpdate}
              onRequestDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="タスクを削除しますか？"
          message={`「${deleteTarget.title}」を削除します。この操作は取り消せません。`}
          confirmLabel="削除する"
          isProcessing={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </div>
  );
}
