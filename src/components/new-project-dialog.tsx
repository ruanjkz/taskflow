import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useProjectsStore } from "@/stores/projects-store";
import { useFocusStore } from "@/stores/focus-store";

const COLORS = ["#7c5cff", "#10b981", "#f59e0b", "#ef4444", "#06b6d4", "#ec4899"];

type Props = {
  open: boolean;
  onClose: () => void;
};

export function NewProjectDialog({ open, onClose }: Props) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [deadline, setDeadline] = useState("");
  const [stagesText, setStagesText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addProject = useProjectsStore((s) => s.addProject);
  const addStage = useProjectsStore((s) => s.addStage);
  const setFocus = useFocusStore((s) => s.setProject);

  function reset() {
    setName("");
    setColor(COLORS[0]);
    setDeadline("");
    setStagesText("");
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const id = await addProject({
        name: trimmed,
        color,
        deadline: deadline || null,
      });

      const stages = stagesText
        .split("\n")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      for (const stage of stages) {
        await addStage(id, stage);
      }

      setFocus(id);
      reset();
      onClose();
    } catch (err) {
      console.error("Falha ao criar projeto:", err);
      setError(String(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!submitting) {
          reset();
          onClose();
        }
      }}
      title="Novo projeto"
      className="w-[340px]"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Nome
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: ECU tuning"
            autoFocus
            disabled={submitting}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Cor
          </label>
          <div className="flex gap-1.5">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={cn(
                  "h-6 w-6 rounded-full transition-transform",
                  color === c && "scale-110 ring-2 ring-ring ring-offset-1 ring-offset-popover",
                )}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Prazo (opcional)
          </label>
          <Input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            disabled={submitting}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] uppercase tracking-wider text-muted-foreground">
            Etapas (uma por linha)
          </label>
          <textarea
            value={stagesText}
            onChange={(e) => setStagesText(e.target.value)}
            placeholder={"Planejamento\nDesenvolvimento\nTeste"}
            rows={4}
            disabled={submitting}
            className="flex w-full rounded-md border border-input bg-transparent px-2.5 py-1.5 text-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:opacity-50 resize-none"
          />
          <p className="mt-1 text-[10px] text-muted-foreground">
            Opcional. Dá pra adicionar depois.
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/50 bg-destructive/10 px-2 py-1.5 text-[11px] text-destructive">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              reset();
              onClose();
            }}
            disabled={submitting}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={!name.trim() || submitting}>
            {submitting ? "Criando..." : "Criar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
