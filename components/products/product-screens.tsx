"use client";

import { ProductDetail } from "@/components/products/product-detail";
import { ProductForm } from "@/components/products/product-form";
import { ProductLoader } from "@/components/products/product-loader";
import { BackLink } from "@/components/shared/back-link";

export function ProductDetailScreen({ id }: { id: string }) {
  return (
    <ProductLoader id={id}>
      {(product) => <ProductDetail product={product} />}
    </ProductLoader>
  );
}

export function EditProductScreen({ id }: { id: string }) {
  return (
    <ProductLoader id={id}>
      {(product) => (
        <>
          <BackLink href={`/products/${id}`}>{product.name}</BackLink>
          <h1 className="mb-6 text-2xl font-extrabold tracking-tight">
            Editar producto
          </h1>
          <ProductForm key={id} product={product} />
        </>
      )}
    </ProductLoader>
  );
}

export function CreateProductScreen() {
  return (
    <>
      <BackLink href="/products">Productos</BackLink>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">
        Crear producto
      </h1>
      <ProductForm />
    </>
  );
}
