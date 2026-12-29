import { Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { plural } from "@/lib/utils/format";

export function SelectionBar({
  label,
  count,
  actionLabel = "Eliminar",
  onClear,
  onDelete,
}: {
  label: string;
  count: number;
  actionLabel?: string;
  onClear: () => void;
  onDelete: () => void;
}) {
  if (count === 0) return null;

  return (
    <div
      role="region"
      aria-label={label}
      className="bg-popover animate-in fade-in slide-in-from-bottom-2 border-primary/40 sticky bottom-4 z-20 mx-auto mt-4 flex w-full max-w-md items-center gap-2 rounded-xl border p-2 pl-4"
    >
      <p aria-live="polite" className="flex-1 text-sm font-bold">
        {plural(count, "seleccionado", "seleccionados")}
      </p>
      <Button variant="ghost" onClick={onClear}>
        <X /> Quitar selección
      </Button>
      <Button variant="destructive" onClick={onDelete}>
        <Trash2 /> {actionLabel}
      </Button>
    </div>
  );
}
