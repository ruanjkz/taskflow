import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectWithProgress } from "@/types";

type Props = {
  projects: ProjectWithProgress[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
};

export function ProjectChips({ projects, onSelect, onNew }: Props) {
  return (
    <div className="flex items-stretch gap-1 border-t border-border/40 px-2 py-2">
      {projects.length === 0 ? (
        <button
          onClick={onNew}
          className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-dashed border-border/60 text-[10.5px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
        >
          <Plus className="h-3 w-3" />
          <span className="label-mono !text-[9px]">outro projeto</span>
        </button>
      ) : (
        <>
          <div className="flex flex-1 gap-1 overflow-x-auto">
            {projects.slice(0, 5).map((p) => {
              const pct = Math.round(p.progress * 100);
              return (
                <button
                  key={p.id}
                  onClick={() => onSelect(p.id)}
                  className={cn(
                    "group relative flex min-w-[64px] flex-1 flex-col items-start gap-0.5 overflow-hidden rounded-md border border-border/30 bg-secondary/40 px-2 py-1.5 text-left transition-all",
                    "hover:border-border/80 hover:bg-secondary/80",
                  )}
                >
                  <div className="flex w-full items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                    <span className="truncate text-[10px] font-medium text-foreground/85">
                      {p.name}
                    </span>
                  </div>
                  <span className="font-mono text-[9px] tabular-nums text-muted-foreground">
                    {pct}%
                  </span>
                  <div
                    className="absolute bottom-0 left-0 h-px transition-all"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: p.color,
                      opacity: 0.6,
                    }}
                  />
                </button>
              );
            })}
          </div>
          <button
            onClick={onNew}
            className="flex w-8 items-center justify-center rounded-md border border-dashed border-border/60 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            title="Novo projeto (⌘N)"
          >
            <Plus className="h-3 w-3" />
          </button>
        </>
      )}
    </div>
  );
}
