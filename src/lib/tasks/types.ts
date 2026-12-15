import {
  Constants,
  type Enums,
  type Tables,
} from "@/lib/supabase/database.types";

export type Task = Tables<"tasks">;

export type TaskStatus = Enums<"task_status">;

/** フォームから入力される値（追加時） */
export type TaskInput = {
  title: string;
  description: string;
};

/** 編集時に送る値 */
export type TaskUpdateInput = TaskInput & { status: TaskStatus };

/** カンバンの列の並び順 */
export const taskStatuses: readonly TaskStatus[] =
  Constants.public.Enums.task_status;

export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: "未着手",
  in_progress: "進行中",
  done: "完了",
};
