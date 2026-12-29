"use client";

import { ProductsGrid } from "@/components/products/products-grid";
import { ProductsTable } from "@/components/products/products-table";
import { useProductsStore } from "@/lib/stores/products-store";
import { cn } from "@/lib/utils/utils";

/** La tabla no cabe en un celular: ahí siempre va la cuadrícula. */
export function ProductsView(
  props: React.ComponentProps<typeof ProductsTable>,
) {
  const view = useProductsStore((state) => state.view);

  return (
    <>
      {view === "table" && (
        <div className="hidden md:block">
          <ProductsTable {...props} />
        </div>
      )}
      <div className={cn(view === "table" && "md:hidden")}>
        <ProductsGrid {...props} />
      </div>
    </>
  );
}
