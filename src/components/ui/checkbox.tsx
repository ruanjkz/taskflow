import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type CheckboxProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
};

export function Checkbox({ checked, onChange, className }: CheckboxProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-[4px] border transition-all duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        checked
          ? "border-primary bg-primary shadow-[0_0_0_2px_hsl(var(--primary)/0.15)]"
          : "border-muted-foreground/40 bg-transparent hover:border-foreground/70 hover:bg-foreground/5",
        className,
      )}
    >
      {checked && <Check className="h-2.5 w-2.5 text-primary-foreground" strokeWidth={3.5} />}
    </button>
  );
}
