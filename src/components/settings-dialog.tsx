import { useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useSettingsStore } from "@/stores/settings-store";
import { modKey, shiftKey, isWindows, isMac, isLinux } from "@/lib/platform";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function SettingsDialog({ open, onClose }: Props) {
  const autostart = useSettingsStore((s) => s.autostart);
  const loaded = useSettingsStore((s) => s.loaded);
  const load = useSettingsStore((s) => s.load);
  const setAutostart = useSettingsStore((s) => s.setAutostart);

  useEffect(() => {
    if (open && !loaded) load();
  }, [open, loaded, load]);

  const platformName = isWindows
    ? "Windows"
    : isMac
      ? "macOS"
      : isLinux
        ? "Linux"
        : "sistema";

  return (
    <Dialog open={open} onClose={onClose} title="Preferências" className="w-[340px]">
      <div className="space-y-4">
        <Section title="Inicialização">
          <Toggle
            label={`Iniciar com o ${platformName}`}
            description={`TaskFlow abre automaticamente ao logar no ${platformName}.`}
            checked={autostart}
            onChange={setAutostart}
            disabled={!loaded}
          />
        </Section>

        <Section title="Atalhos">
          <ShortcutRow keys={[modKey, shiftKey, "T"]} label="Abrir/fechar popup" global />
          <ShortcutRow keys={[modKey, "N"]} label="Novo projeto" />
          <ShortcutRow keys={[modKey, "1-9"]} label="Trocar projeto em foco" />
        </Section>
      </div>
    </Dialog>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="label-mono mb-2">{title}</h4>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

type ToggleProps = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
};

function Toggle({ label, description, checked, onChange, disabled }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className="flex w-full items-center gap-3 rounded-md border border-border/40 bg-background/30 p-2.5 text-left transition-colors hover:border-border/80 hover:bg-background/50 disabled:cursor-wait disabled:opacity-50"
    >
      <div className="flex-1">
        <div className="text-[12px] font-medium text-foreground">{label}</div>
        {description && (
          <div className="mt-0.5 text-[10.5px] leading-snug text-muted-foreground">
            {description}
          </div>
        )}
      </div>
      <div
        className={`relative h-4 w-7 shrink-0 rounded-full transition-colors ${
          checked ? "bg-primary" : "bg-secondary"
        }`}
      >
        <div
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-all ${
            checked ? "left-3" : "left-0.5"
          }`}
        />
      </div>
    </button>
  );
}

function ShortcutRow({
  keys,
  label,
  global,
}: {
  keys: string[];
  label: string;
  global?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2 px-1">
      <div className="flex items-center gap-1.5 text-[11px] text-foreground/80">
        {label}
        {global && (
          <span className="label-mono !text-[8px] text-primary/80">global</span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {keys.map((k, i) => (
          <kbd
            key={i}
            className="min-w-[18px] rounded border border-border/60 bg-background/40 px-1 py-px text-center font-mono text-[9.5px] text-foreground/85"
          >
            {k}
          </kbd>
        ))}
      </div>
    </div>
  );
}
