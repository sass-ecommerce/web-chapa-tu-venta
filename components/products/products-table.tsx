"use client";

import Link from "next/link";

import { ProductStatus } from "@/components/products/product-status";
import { PriceTag } from "@/components/shared/price-tag";
import { ProductPhoto } from "@/components/shared/product-photo";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Product } from "@/lib/types/product";
import { formatDay } from "@/lib/utils/format";

export function ProductsTable({
  products,
  selectedIds,
  onToggle,
  onSelect,
  renderActions,
}: {
  products: Product[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onSelect: (ids: string[]) => void;
  renderActions: (product: Product) => React.ReactNode;
}) {
  const allSelected = selectedIds.length === products.length;

  return (
    <div className="bg-card overflow-hidden rounded-xl border">
      <Table className="table-fixed">
        <TableHeader>
          <TableRow className="text-xs hover:bg-transparent">
            <TableHead className="w-12 pl-4">
              <Checkbox
                aria-label="Seleccionar todos los de esta página"
                checked={
                  allSelected ||
                  (selectedIds.length > 0 ? "indeterminate" : false)
                }
                onCheckedChange={() =>
                  onSelect(allSelected ? [] : products.map(({ id }) => id))
                }
              />
            </TableHead>
            <TableHead>Producto</TableHead>
            <TableHead className="hidden w-36 lg:table-cell">
              Categoría
            </TableHead>
            <TableHead className="w-40">Precio</TableHead>
            <TableHead className="w-28">Estado</TableHead>
            <TableHead className="hidden w-24 xl:table-cell">Creado</TableHead>
            <TableHead className="w-14">
              <span className="sr-only">Acciones</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const selected = selectedIds.includes(product.id);
            return (
              <TableRow
                key={product.id}
                data-state={selected ? "selected" : undefined}
                className="data-[state=selected]:bg-tag"
              >
                <TableCell className="pl-4">
                  <Checkbox
                    aria-label={`Seleccionar ${product.name}`}
                    checked={selected}
                    onCheckedChange={() => onToggle(product.id)}
                  />
                </TableCell>
                <TableCell>
                  <Link
                    href={`/products/${product.id}`}
                    className="group/product focus-visible:ring-ring/50 flex items-center gap-3 rounded-lg outline-none focus-visible:ring-3"
                  >
                    <ProductPhoto
                      product={product}
                      sizes="48px"
                      className="w-12"
                    />
                    <div className="min-w-0">
                      <p
                        className="truncate font-bold group-hover/product:underline"
                        title={product.name}
                      >
                        {product.name}
                      </p>
                      <p className="text-muted-foreground truncate text-xs">
                        {product.description ?? "Sin descripción"}
                      </p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground hidden truncate lg:table-cell">
                  {product.category?.name ?? "Sin categoría"}
                </TableCell>
                <TableCell>
                  <PriceTag value={product.basePrice} />
                </TableCell>
                <TableCell>
                  <ProductStatus isActive={product.isActive} />
                </TableCell>
                <TableCell className="text-muted-foreground hidden text-xs tabular-nums xl:table-cell">
                  {product.createdAt && formatDay(product.createdAt)}
                </TableCell>
                <TableCell>{renderActions(product)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
