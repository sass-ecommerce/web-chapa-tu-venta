"use client";

import { LayoutGrid, Rows3 } from "lucide-react";
import { RadioGroup } from "radix-ui";

import {
  useProductsStore,
  type ProductsView,
} from "@/lib/stores/products-store";
import { cn } from "@/lib/utils/utils";

const VIEWS = [
  { value: "table", label: "Ver como tabla", icon: Rows3 },
  { value: "grid", label: "Ver como cuadrícula", icon: LayoutGrid },
];

/** Tabla o cuadrícula. La elección vale para productos y colecciones. */
export function ViewToggle({ className }: { className?: string }) {
  const { view, setView } = useProductsStore();

  return (
    <RadioGroup.Root
      aria-label="Forma de ver los productos"
      orientation="horizontal"
      value={view}
      onValueChange={(value) => setView(value as ProductsView)}
      className={cn("bg-muted hidden rounded-lg p-0.5 md:flex", className)}
    >
      {VIEWS.map(({ value, label, icon: Icon }) => (
        <RadioGroup.Item
          key={value}
          value={value}
          aria-label={label}
          title={label}
          className="text-muted-foreground hover:text-foreground data-checked:border-border data-checked:bg-card data-checked:text-foreground focus-visible:ring-ring/50 grid h-7 w-8 place-items-center rounded-md border border-transparent transition-colors outline-none focus-visible:ring-3"
        >
          <Icon aria-hidden className="size-4" />
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
