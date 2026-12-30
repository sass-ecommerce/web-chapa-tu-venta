"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { ProductPhoto } from "@/components/shared/product-photo";
import { SearchInput } from "@/components/shared/search-input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import {
  useAddCollectionProducts,
  useCollectionProductIds,
} from "@/lib/queries/collections";
import { useProductSearch } from "@/lib/queries/products";
import type { Collection } from "@/lib/types/collection";
import { formatPrice, plural } from "@/lib/utils/format";
import { cn } from "@/lib/utils/utils";

export function AddProductsSheet({ collection }: { collection: Collection }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="lg" className="px-3.5 font-bold">
          <Plus /> Agregar productos
        </Button>
      </SheetTrigger>
      <SheetContent className="bg-background gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        {/* Se monta al abrir: cada vez empieza sin búsqueda ni selección. */}
        <ProductPicker collection={collection} onDone={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function ProductPicker({
  collection,
  onDone,
}: {
  collection: Collection;
  onDone: () => void;
}) {
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const included = useCollectionProductIds(collection.id);
  const results = useProductSearch(useDebouncedValue(search.trim()));
  const addMutation = useAddCollectionProducts(collection.id);
  const products = results.data?.pages.flatMap((page) => page.products) ?? [];

  const toggle = (id: string) =>
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selected) => selected !== id)
        : [...current, id],
    );

  const add = () =>
    addMutation.mutate(selectedIds, {
      onSuccess: () => {
        toast.success(
          selectedIds.length === 1
            ? "Producto agregado"
            : `${selectedIds.length} productos agregados`,
        );
        onDone();
      },
      onError: ({ message }) => toast.error(message),
    });

  return (
    <>
      <SheetHeader className="gap-1 border-b">
        <SheetTitle className="font-bold">Agregar productos</SheetTitle>
        <SheetDescription className="truncate">
          A “{collection.name}”
        </SheetDescription>
        <SearchInput
          label="Buscar producto para agregar"
          placeholder="Buscar producto…"
          value={search}
          onChange={setSearch}
          className="mt-3"
        />
      </SheetHeader>

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {results.isError || included.isError ? (
          <div className="py-16 text-center">
            <p className="mb-4 font-bold">No pudimos cargar tus productos</p>
            <Button
              variant="outline"
              onClick={() => {
                void results.refetch();
                void included.refetch();
              }}
            >
              Reintentar
            </Button>
          </div>
        ) : !results.data || !included.data ? (
          <div role="status" className="space-y-2">
            <span className="sr-only">Cargando productos</span>
            {[1, 2, 3, 4, 5, 6].map((row) => (
              <Skeleton key={row} className="h-16 rounded-lg" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-muted-foreground py-16 text-center">
            {search
              ? "Ningún producto coincide con tu búsqueda."
              : "Todavía no tienes productos en tu catálogo."}
          </p>
        ) : (
          <ul
            className={cn(
              "space-y-1 transition-opacity",
              results.isPlaceholderData && "opacity-60",
            )}
          >
            {products.map((product) => {
              const already = included.data.includes(product.id);
              return (
                <li key={product.id}>
                  <label
                    className={cn(
                      "flex items-center gap-3 rounded-lg p-2 transition-colors",
                      !already &&
                        "hover:bg-muted has-data-checked:bg-tag cursor-pointer",
                    )}
                  >
                    <Checkbox
                      aria-label={product.name}
                      checked={already || selectedIds.includes(product.id)}
                      disabled={already}
                      onCheckedChange={() => toggle(product.id)}
                      className="bg-card"
                    />
                    <ProductPhoto
                      product={product}
                      sizes="48px"
                      className={cn("w-12", already && "opacity-50")}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">
                        {product.name}
                      </span>
                      <span className="text-muted-foreground block text-xs">
                        {already
                          ? "Ya está en la colección"
                          : `${formatPrice(product.basePrice)}${product.isActive ? "" : " · Pausado"}`}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        {results.hasNextPage && (
          <Button
            variant="ghost"
            className="mt-2 w-full"
            disabled={results.isFetchingNextPage}
            onClick={() => results.fetchNextPage()}
          >
            {results.isFetchingNextPage ? "Cargando…" : "Ver más productos"}
          </Button>
        )}
      </div>

      <SheetFooter className="border-t">
        <Button
          size="lg"
          className="font-bold"
          disabled={selectedIds.length === 0 || addMutation.isPending}
          onClick={add}
        >
          {addMutation.isPending
            ? "Agregando…"
            : selectedIds.length === 0
              ? "Elige los productos"
              : `Agregar ${plural(selectedIds.length, "producto", "productos")}`}
        </Button>
      </SheetFooter>
    </>
  );
}
