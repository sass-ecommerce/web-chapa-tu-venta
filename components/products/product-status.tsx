import { cn } from "@/lib/utils/utils";

export function ProductStatus({ isActive }: { isActive: boolean }) {
  return (
    <span
      data-slot="product-status"
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap",
        isActive ? "text-success" : "text-muted-foreground",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          isActive ? "bg-success" : "ring-muted-foreground ring-1 ring-inset",
        )}
      />
      {isActive ? "Visible" : "Pausado"}
    </span>
  );
}
