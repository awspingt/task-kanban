import { createClient } from "@/lib/supabase/client";
import type { Task, TaskInput, TaskStatus, TaskUpdateInput } from "./types";
import { normalizeTaskInput } from "./validation";

export async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await createClient()
    .from("tasks")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw new Error("タスクの取得に失敗しました。");
  return data;
}

export async function createTask(
  input: TaskInput,
  status: TaskStatus,
): Promise<Task> {
  const { data, error } = await createClient()
    .from("tasks")
    .insert({ ...normalizeTaskInput(input), status })
    .select()
    .single();

  if (error) throw new Error("タスクの追加に失敗しました。");
  return data;
}

export async function updateTask(
  id: string,
  input: TaskUpdateInput,
): Promise<Task> {
  const { data, error } = await createClient()
    .from("tasks")
    .update({ ...normalizeTaskInput(input), status: input.status })
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error("タスクの更新に失敗しました。");
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await createClient().from("tasks").delete().eq("id", id);

  if (error) throw new Error("タスクの削除に失敗しました。");
}
