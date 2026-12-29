import type { Metadata } from "next";

import { CollectionsScreen } from "@/components/collections/collections-screen";

export const metadata: Metadata = { title: "Colecciones" };

export default function CollectionsPage() {
  return <CollectionsScreen />;
}
