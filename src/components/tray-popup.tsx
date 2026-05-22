import { useEffect, useMemo, useState } from "react";
import { Plus, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectHeader } from "@/components/project-header";
import { StagesAndTasks } from "@/components/stages-and-tasks";
import { ProjectChips } from "@/components/project-chips";
import { QuickAddTask } from "@/components/quick-add-task";
import { NewProjectDialog } from "@/components/new-project-dialog";
import { SettingsDialog } from "@/components/settings-dialog";
import { useProjectsStore } from "@/stores/projects-store";
import { useFocusStore } from "@/stores/focus-store";
import { modKey } from "@/lib/platform";

export function TrayPopup() {
  const projects = useProjectsStore((s) => s.projects);
  const loading = useProjectsStore((s) => s.loading);
  const focusId = useFocusStore((s) => s.projectId);
  const setFocus = useFocusStore((s) => s.setProject);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const focused = useMemo(() => {
    if (focusId) return projects.find((p) => p.id === focusId) ?? projects[0] ?? null;
    return projects[0] ?? null;
  }, [projects, focusId]);

  const others = useMemo(
    () => projects.filter((p) => p.id !== focused?.id),
    [projects, focused],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        setShowNewProject(true);
        return;
      }
      const num = parseInt(e.key, 10);
      if ((e.ctrlKey || e.metaKey) && !Number.isNaN(num) && num >= 1 && num <= 9) {
        const target = projects[num - 1];
        if (target) {
          e.preventDefault();
          setFocus(target.id);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projects, setFocus]);

  return (
    <div className="surface grain relative flex h-full w-full flex-col overflow-hidden rounded-[var(--radius)]">
      {loading && projects.length === 0 ? (
        <LoadingState />
      ) : !focused ? (
        <EmptyState onCreate={() => setShowNewProject(true)} />
      ) : (
        <>
          <ProjectHeader project={focused} />
          <div className="flex-1 overflow-y-auto px-3">
            <StagesAndTasks project={focused} />
          </div>
          <QuickAddTask project={focused} />
        </>
      )}

      {focused && (
        <ProjectChips
          projects={others}
          activeId={focused.id}
          onSelect={setFocus}
          onNew={() => setShowNewProject(true)}
        />
      )}

      <Footer onSettings={() => setShowSettings(true)} />

      <NewProjectDialog
        open={showNewProject}
        onClose={() => setShowNewProject(false)}
      />
      <SettingsDialog open={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="flex items-center gap-2">
        <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
        <span className="label-mono">carregando</span>
      </div>
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="relative">
        <div className="absolute inset-0 -z-10 animate-pulse rounded-full bg-primary/10 blur-2xl" />
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card">
          <Plus className="h-5 w-5 text-primary" strokeWidth={2.5} />
        </div>
      </div>
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-foreground">Sem projetos</h2>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Crie seu primeiro projeto e<br />
          organize por etapas e tarefas.
        </p>
      </div>
      <Button size="sm" onClick={onCreate}>
        Criar projeto
      </Button>
    </div>
  );
}

function Footer({ onSettings }: { onSettings: () => void }) {
  return (
    <div className="flex items-center justify-between border-t border-border/40 px-3 py-2">
      <div className="flex items-center gap-2 label-mono !text-[8.5px]">
        <Kbd>{modKey}</Kbd>
        <Kbd>N</Kbd>
        <span>novo</span>
        <span className="text-muted-foreground/30">·</span>
        <Kbd>{modKey}</Kbd>
        <Kbd>1-9</Kbd>
        <span>trocar</span>
      </div>
      <button
        onClick={onSettings}
        className="flex items-center gap-1.5 rounded px-1 py-0.5 transition-colors hover:bg-accent/40"
        title="Preferências"
      >
        <Settings className="h-3 w-3 text-muted-foreground" />
      </button>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex min-h-[14px] min-w-[14px] items-center justify-center rounded border border-border/60 bg-background/40 px-1 py-px font-mono text-[8.5px] text-foreground/80">
      {children}
    </kbd>
  );
}
