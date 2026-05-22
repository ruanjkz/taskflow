import { useEffect } from "react";
import { TrayPopup } from "@/components/tray-popup";
import { useProjectsStore } from "@/stores/projects-store";

export default function App() {
  const loadAll = useProjectsStore((s) => s.loadAll);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  return (
    <div className="h-full w-full p-1.5">
      <TrayPopup />
    </div>
  );
}
