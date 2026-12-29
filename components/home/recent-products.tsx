import Link from "next/link";
import type { UseQueryResult } from "@tanstack/react-query";

import { ProductStatus } from "@/components/products/product-status";
import { PriceTag } from "@/components/shared/price-tag";
import { ProductPhoto } from "@/components/shared/product-photo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProductsStore } from "@/lib/stores/products-store";
import type { ProductsPage } from "@/lib/types/product";

export function RecentProducts({
  query: { data, isError, isFetching, refetch },
}: {
  query: UseQueryResult<ProductsPage>;
}) {
  const clearFilters = useProductsStore((state) => state.clearFilters);

  return (
    <section
      aria-labelledby="recent-products"
      className="bg-card min-w-0 overflow-hidden rounded-xl border"
    >
      <div className="flex h-13 items-center justify-between gap-3 border-b pr-2 pl-4">
        <h2 id="recent-products" className="font-bold">
          Productos recientes
        </h2>
        <Button asChild variant="ghost">
          <Link href="/products" onClick={clearFilters}>
            Ver todos
          </Link>
        </Button>
      </div>

      {data ? (
        <ul className="divide-y">
          {data.products.map((product) => (
            <li key={product.id}>
              <Link
                href={`/products/${product.id}`}
                className="hover:bg-muted focus-visible:ring-ring/50 flex items-center gap-3 px-4 py-2.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
              >
                <ProductPhoto product={product} sizes="48px" className="w-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">
                    {product.name}
                  </span>
                  <ProductStatus isActive={product.isActive} />
                </span>
                <PriceTag value={product.basePrice} />
              </Link>
            </li>
          ))}
        </ul>
      ) : isError ? (
        <div className="px-4 py-14 text-center">
          <p className="mb-4 font-bold">No pudimos cargar tus productos</p>
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => refetch()}
          >
            {isFetching ? "Reintentando…" : "Reintentar"}
          </Button>
        </div>
      ) : (
        <div role="status" className="space-y-3 p-4">
          <span className="sr-only">Cargando productos</span>
          {[1, 2, 3, 4, 5].map((row) => (
            <Skeleton key={row} className="h-13 rounded-lg" />
          ))}
        </div>
      )}
    </section>
  );
}
