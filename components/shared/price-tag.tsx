import { cn } from "@/lib/utils/utils";
import { formatPrice } from "@/lib/utils/format";

/** El precio como etiqueta de papel, igual que en la app. */
export function PriceTag({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <span
      data-slot="price-tag"
      className={cn(
        "price-tag bg-tag text-tag-foreground inline-flex h-7 items-center pr-2.5 pl-4 text-sm font-bold whitespace-nowrap tabular-nums",
        className,
      )}
    >
      {formatPrice(value)}
    </span>
  );
}
