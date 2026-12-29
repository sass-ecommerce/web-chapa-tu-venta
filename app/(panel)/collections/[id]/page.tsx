import type { Metadata } from "next";

import { CollectionDetailScreen } from "@/components/collections/collection-detail-screen";

export const metadata: Metadata = { title: "Colección" };

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <CollectionDetailScreen id={(await params).id} />;
}
