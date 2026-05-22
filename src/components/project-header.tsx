import { MoreHorizontal, Trash2, Clock, Move } from "lucide-react";
import { useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog } from "@/components/ui/dialog";
import { formatDeadline, cn } from "@/lib/utils";
import { useProjectsStore } from "@/stores/projects-store";
import { useFocusStore } from "@/stores/focus-store";
import type { ProjectWithProgress } from "@/types";

type Props = { project: ProjectWithProgress };

const urgencyClass = {
  none: "text-muted-foreground bg-secondary/60",
  soon: "text-amber-300 bg-amber-500/10",
  critical: "text-orange-300 bg-orange-500/15",
  overdue: "text-red-300 bg-red-500/15",
};

export function ProjectHeader({ project }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const archiveProject = useProjectsStore((s) => s.archiveProject);
  const setFocus = useFocusStore((s) => s.setProject);
  const deadline = formatDeadline(project.deadline);
  const progressPct = Math.round(project.progress * 100);

  return (
    <div
      data-tauri-drag-region
      className="cursor-grab active:cursor-grabbing border-b border-border/40 px-3 pb-3 pt-3.5"
    >
      <div data-tauri-drag-region className="flex items-start gap-2.5">
        <div
          className="mt-1 h-2 w-2 shrink-0 rounded-full ring-2 ring-offset-2 ring-offset-popover"
          style={{
            backgroundColor: project.color,
            // @ts-expect-error css var
            "--tw-ring-color": project.color + "40",
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold leading-snug tracking-tight">
            {project.name}
          </div>
          {project.nextStage && (
            <div className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
              <span className="label-mono">próx</span>
              <span className="mx-1 text-muted-foreground/40">·</span>
              <span className="text-foreground/70">{project.nextStage.name}</span>
            </div>
          )}
        </div>

        {deadline.label && (
          <div
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
              urgencyClass[deadline.urgency],
            )}
          >
            <Clock className="h-2.5 w-2.5" strokeWidth={2.5} />
            {deadline.label}
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMenuOpen(true)}
          className="-mr-1 h-6 w-6"
        >
          <MoreHorizontal className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="mt-3 flex items-center gap-2.5">
        <Progress
          value={project.progress}
          className="h-1 flex-1"
          barClassName={
            progressPct === 100
              ? "bg-emerald-400"
              : "bg-gradient-to-r from-primary/80 to-primary"
          }
        />
        <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
          {progressPct}
          <span className="text-muted-foreground/40">%</span>
        </span>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={project.name}>
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={async () => {
              setMenuOpen(false);
              await invoke("reset_window_position");
            }}
          >
            <Move className="h-3 w-3" /> Reposicionar perto do tray
          </Button>
          <Button
            variant="destructive"
            className="w-full justify-start"
            onClick={async () => {
              await archiveProject(project.id);
              setFocus(null);
              setMenuOpen(false);
            }}
          >
            <Trash2 className="h-3 w-3" /> Arquivar projeto
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
