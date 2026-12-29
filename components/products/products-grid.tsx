"use client";

import Link from "next/link";

import { ProductStatus } from "@/components/products/product-status";
import { PriceTag } from "@/components/shared/price-tag";
import { ProductPhoto } from "@/components/shared/product-photo";
import { Checkbox } from "@/components/ui/checkbox";
import type { Product } from "@/lib/types/product";
import { cn } from "@/lib/utils/utils";

export function ProductsGrid({
  products,
  selectedIds,
  onToggle,
  renderActions,
}: {
  products: Product[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  renderActions: (product: Product) => React.ReactNode;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-4 xl:grid-cols-5">
      {products.map((product) => {
        const selected = selectedIds.includes(product.id);
        return (
          <li
            key={product.id}
            className={cn(
              "bg-card relative flex flex-col rounded-xl border p-2 transition-colors",
              selected && "border-primary bg-tag",
            )}
          >
            <ProductPhoto
              product={product}
              sizes="(min-width: 1280px) 200px, (min-width: 640px) 30vw, 45vw"
              className={cn(!product.isActive && "opacity-55")}
            />
            {/* El área de toque es más grande que la casilla. */}
            <label className="absolute top-2 left-2 z-10 grid size-10 place-items-center">
              <Checkbox
                aria-label={`Seleccionar ${product.name}`}
                checked={selected}
                onCheckedChange={() => onToggle(product.id)}
                className="bg-card dark:bg-card size-5"
              />
            </label>
            <div className="flex flex-1 flex-col items-start gap-1 px-1 pt-2.5 pb-1">
              <p
                className="line-clamp-2 text-sm leading-snug font-bold"
                title={product.name}
              >
                {/* El enlace cubre la foto; la casilla y el menú quedan encima. */}
                <Link
                  href={`/products/${product.id}`}
                  className="focus-visible:after:ring-ring/50 outline-none after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:after:ring-3"
                >
                  {product.name}
                </Link>
              </p>
              <p className="text-muted-foreground w-full truncate text-xs">
                {product.category?.name ?? "Sin categoría"}
              </p>
              <PriceTag value={product.basePrice} className="mt-auto" />
              <div className="flex w-full items-center justify-between">
                <ProductStatus isActive={product.isActive} />
                <div className="relative z-10 -mr-1">
                  {renderActions(product)}
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
