import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PageMeta } from "@/lib/types/product";

export function ProductsPagination({
  meta: { page, limit, total, totalPages },
  onPageChange,
}: {
  meta: PageMeta;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const first = (page - 1) * limit + 1;

  return (
    <nav
      aria-label="Páginas de productos"
      className="mt-4 flex items-center justify-between gap-3"
    >
      <p className="text-muted-foreground text-sm tabular-nums">
        {first}–{Math.min(page * limit, total)} de {total}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft /> Anterior
        </Button>
        <Button
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Siguiente <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}
