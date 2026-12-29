import type { Metadata } from "next";

import { ProductDetailScreen } from "@/components/products/product-screens";

export const metadata: Metadata = { title: "Producto" };

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <ProductDetailScreen id={(await params).id} />;
}
