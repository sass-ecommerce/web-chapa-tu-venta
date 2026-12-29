import type { Metadata } from "next";

import { CreateProductScreen } from "@/components/products/product-screens";

export const metadata: Metadata = { title: "Crear producto" };

export default function CreateProductPage() {
  return <CreateProductScreen />;
}
