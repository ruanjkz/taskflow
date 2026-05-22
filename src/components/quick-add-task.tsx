import { useState } from "react";
import { CornerDownLeft } from "lucide-react";
import { useProjectsStore } from "@/stores/projects-store";
import type { ProjectWithProgress } from "@/types";

type Props = { project: ProjectWithProgress };

export function QuickAddTask({ project }: Props) {
  const [title, setTitle] = useState("");
  const [focused, setFocused] = useState(false);
  const addTask = useProjectsStore((s) => s.addTask);
  const addStage = useProjectsStore((s) => s.addStage);

  const targetStageId = project.nextStage?.id ?? project.stages[0]?.id ?? null;
  const targetStageName = project.nextStage?.name ?? project.stages[0]?.name;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;

    let stageId = targetStageId;
    if (!stageId) {
      stageId = await addStage(project.id, "Geral");
    }
    await addTask(stageId, value);
    setTitle("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-border/40 px-3 py-2.5"
    >
      <div className="flex items-center gap-2 rounded-lg border border-border/50 bg-background/40 px-2.5 py-1.5 transition-colors focus-within:border-primary/60 focus-within:bg-background/60">
        <span className="text-muted-foreground/70">+</span>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={
            targetStageName
              ? `Tarefa rápida em ${targetStageName.toLowerCase()}`
              : "Tarefa rápida"
          }
          className="flex-1 bg-transparent text-[12px] outline-none placeholder:text-muted-foreground/60"
        />
        {title.trim() && (
          <button
            type="submit"
            className="flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 text-[9px] font-medium text-primary transition-colors hover:bg-primary/20"
          >
            <CornerDownLeft className="h-2.5 w-2.5" strokeWidth={2.5} />
            enter
          </button>
        )}
        {!title.trim() && focused && (
          <span className="label-mono !text-[8.5px]">enter</span>
        )}
      </div>
    </form>
  );
}
