import { KanbanSquare } from "lucide-react";
import { TaskBoard } from "@/components/TaskBoard";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-muted/40">
      <header className="border-b bg-background/80 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-4">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <KanbanSquare className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-heading text-lg leading-tight font-semibold tracking-tight">
              タスクカンバン
            </h1>
            <p className="text-sm text-muted-foreground">
              タスクを追加して、進み具合に合わせて移動しましょう
            </p>
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6">
        <TaskBoard />
      </main>
    </div>
  );
}
