"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";

import { AttributeValue } from "@/components/products/attribute-value";
import { DeleteProductsDialog } from "@/components/products/delete-products-dialog";
import { ProductActions } from "@/components/products/product-actions";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductStatus } from "@/components/products/product-status";
import { BackLink } from "@/components/shared/back-link";
import { PriceTag } from "@/components/shared/price-tag";
import { Button } from "@/components/ui/button";
import { useDeleteProducts } from "@/lib/queries/products";
import type { Product } from "@/lib/types/product";
import { trailLabel } from "@/lib/utils/category-tree";
import { formatDay } from "@/lib/utils/format";
import { sortedImages } from "@/lib/utils/product-form";

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const deleteMutation = useDeleteProducts();
  const [confirming, setConfirming] = useState(false);
  const attributes = product.attributes ?? [];

  const confirmDelete = () =>
    deleteMutation.mutate([product.id], {
      onSuccess: () => {
        toast.success("Producto eliminado");
        router.replace("/products");
      },
      onError: () => toast.error("No se pudo eliminar. Inténtalo de nuevo."),
    });

  return (
    <>
      <BackLink href="/products">Productos</BackLink>
      <div className="mb-6 flex items-start justify-between gap-4">
        <h1 className="min-w-0 text-2xl font-extrabold tracking-tight text-pretty break-words">
          {product.name}
        </h1>
        <div className="flex shrink-0 gap-1.5">
          <Button asChild size="lg" className="px-3.5 font-bold">
            <Link href={`/products/${product.id}/edit`}>
              <Pencil /> Editar
            </Link>
          </Button>
          <ProductActions
            product={product}
            onDelete={() => setConfirming(true)}
            className="size-9"
          />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
        <ProductGallery images={sortedImages(product)} name={product.name} />

        <div className="flex flex-col gap-7">
          <div className="flex flex-col items-start gap-3">
            <p className="text-muted-foreground text-sm">
              {trailLabel(product.categories ?? []) || "Sin categoría"}
            </p>
            <PriceTag
              value={product.basePrice}
              className="h-12 pr-5 pl-7 text-2xl font-extrabold [--cut:0.8rem]"
            />
            <ProductStatus isActive={product.isActive} />
          </div>

          <section>
            <h2 className="mb-1.5 font-bold">Descripción</h2>
            <p className="text-muted-foreground max-w-prose text-sm leading-relaxed break-words whitespace-pre-line">
              {product.description || "Sin descripción"}
            </p>
          </section>

          {attributes.length > 0 && (
            <section>
              <h2 className="mb-1.5 font-bold">Atributos</h2>
              <dl className="bg-card divide-y rounded-xl border px-4 text-sm">
                {attributes.map((attribute) => (
                  <div
                    key={`${attribute.attributeKey}-${attribute.value}`}
                    className="flex justify-between gap-4 py-2.5"
                  >
                    <dt className="text-muted-foreground">
                      {attribute.attributeLabel}
                    </dt>
                    <dd className="text-right">
                      <AttributeValue attribute={attribute} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {product.createdAt && (
            <p className="text-muted-foreground text-xs">
              Creado el {formatDay(product.createdAt)}
              {product.updatedAt &&
                product.updatedAt !== product.createdAt &&
                ` y editado el ${formatDay(product.updatedAt)}`}
            </p>
          )}
        </div>
      </div>

      <DeleteProductsDialog
        products={[product]}
        open={confirming}
        pending={deleteMutation.isPending || deleteMutation.isSuccess}
        onCancel={() => setConfirming(false)}
        onConfirm={confirmDelete}
      />
    </>
  );
}
