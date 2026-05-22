import { useState } from "react";
import { Plus, X, Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProjectsStore } from "@/stores/projects-store";
import type { ProjectWithProgress, StageWithTasks } from "@/types";

type Props = { project: ProjectWithProgress };

export function StagesAndTasks({ project }: Props) {
  const [addingStage, setAddingStage] = useState(false);
  const [stageName, setStageName] = useState("");
  const addStage = useProjectsStore((s) => s.addStage);

  if (project.stages.length === 0 && !addingStage) {
    return (
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <p className="text-[11px] text-muted-foreground/80">
          Sem etapas ainda
        </p>
        <Button size="sm" variant="outline" onClick={() => setAddingStage(true)}>
          <Plus className="h-3 w-3" /> Criar primeira etapa
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-3">
      {project.stages.map((stage) => (
        <StageBlock key={stage.id} stage={stage} />
      ))}

      {addingStage ? (
        <InlineStageAdd
          value={stageName}
          onChange={setStageName}
          onSubmit={async () => {
            const name = stageName.trim();
            if (!name) return;
            await addStage(project.id, name);
            setStageName("");
            setAddingStage(false);
          }}
          onCancel={() => {
            setStageName("");
            setAddingStage(false);
          }}
        />
      ) : (
        <button
          onClick={() => setAddingStage(true)}
          className="group flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-[11px] text-muted-foreground/70 transition-colors hover:bg-accent/30 hover:text-foreground"
        >
          <Plus className="h-3 w-3 transition-transform group-hover:rotate-90" />
          <span className="label-mono !text-[9px] group-hover:text-foreground/80">
            Nova etapa
          </span>
        </button>
      )}
    </div>
  );
}

function StageBlock({ stage }: { stage: StageWithTasks }) {
  const [addingTask, setAddingTask] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const toggleStage = useProjectsStore((s) => s.toggleStage);
  const toggleTask = useProjectsStore((s) => s.toggleTask);
  const removeTask = useProjectsStore((s) => s.removeTask);
  const removeStage = useProjectsStore((s) => s.removeStage);
  const addTask = useProjectsStore((s) => s.addTask);

  const completed = stage.completedAt !== null;
  const doneCount = stage.tasks.filter((t) => t.done).length;
  const totalCount = stage.tasks.length;

  async function handleAddTask() {
    const value = taskTitle.trim();
    if (!value) return;
    await addTask(stage.id, value);
    setTaskTitle("");
  }

  return (
    <div className="group/stage">
      <div className="mb-2 flex items-center gap-2">
        <button
          onClick={() => toggleStage(stage.id, !completed)}
          className={cn(
            "label-mono inline-flex items-center gap-1.5 transition-colors",
            completed
              ? "text-muted-foreground/40 line-through"
              : "hover:text-foreground/90",
          )}
        >
          <span
            className={cn(
              "h-1 w-1 rounded-full transition-colors",
              completed
                ? "bg-muted-foreground/40"
                : totalCount > 0 && doneCount === totalCount
                  ? "bg-emerald-400"
                  : "bg-primary/70",
            )}
          />
          {stage.name}
        </button>
        {totalCount > 0 && (
          <span className="font-mono text-[9px] tabular-nums text-muted-foreground/60">
            {doneCount}/{totalCount}
          </span>
        )}
        <div className="flex-1 border-t border-border/40" />
        <button
          onClick={() => removeStage(stage.id)}
          className="opacity-0 transition-opacity group-hover/stage:opacity-100"
          title="Remover etapa"
        >
          <X className="h-3 w-3 text-muted-foreground/60 hover:text-destructive" />
        </button>
      </div>

      <ul className="space-y-px">
        {stage.tasks.map((task) => (
          <li
            key={task.id}
            className="group/task flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-accent/30"
          >
            <Checkbox
              checked={task.done}
              onChange={(checked) => toggleTask(task.id, checked)}
            />
            <span
              className={cn(
                "flex-1 truncate text-[12px] leading-tight transition-colors",
                task.done && "text-muted-foreground line-through",
              )}
            >
              {task.title}
            </span>
            <button
              onClick={() => removeTask(task.id)}
              className="opacity-0 transition-opacity group-hover/task:opacity-100"
              title="Remover tarefa"
            >
              <X className="h-3 w-3 text-muted-foreground/60 hover:text-destructive" />
            </button>
          </li>
        ))}

        {addingTask ? (
          <li className="flex items-center gap-1.5 py-1 pl-0.5 pr-1">
            <Checkbox checked={false} onChange={() => {}} className="opacity-40" />
            <Input
              autoFocus
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTask();
                } else if (e.key === "Escape") {
                  setAddingTask(false);
                  setTaskTitle("");
                }
              }}
              placeholder="Nova tarefa"
              className="h-6 border-0 bg-transparent px-1 text-[12px] focus-visible:ring-0"
            />
            <button
              onClick={() => {
                setAddingTask(false);
                setTaskTitle("");
              }}
              className="text-muted-foreground/60 hover:text-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          </li>
        ) : (
          <li>
            <button
              onClick={() => setAddingTask(true)}
              className="flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-[11px] text-muted-foreground/50 transition-colors hover:bg-accent/20 hover:text-foreground/80"
            >
              <Plus className="h-3 w-3" />
              <span>adicionar tarefa</span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

type InlineStageAddProps = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
};

function InlineStageAdd({ value, onChange, onSubmit, onCancel }: InlineStageAddProps) {
  return (
    <div className="flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/5 px-2 py-1">
      <span className="h-1 w-1 rounded-full bg-primary/70" />
      <Input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          } else if (e.key === "Escape") {
            onCancel();
          }
        }}
        placeholder="Nome da etapa"
        className="h-6 border-0 bg-transparent px-0 text-[11px] font-medium uppercase tracking-wider focus-visible:ring-0"
      />
      <button
        onClick={onSubmit}
        className="rounded p-0.5 text-primary hover:bg-primary/10"
      >
        <Check className="h-3 w-3" />
      </button>
      <button
        onClick={onCancel}
        className="rounded p-0.5 text-muted-foreground hover:bg-accent/40"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
