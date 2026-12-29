import type { Metadata } from "next";

import { EditProductScreen } from "@/components/products/product-screens";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <EditProductScreen id={(await params).id} />;
}
