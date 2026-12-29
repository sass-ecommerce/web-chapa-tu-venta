"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, Layers, Share2 } from "lucide-react";

import { AddProductsSheet } from "@/components/collections/add-products-sheet";
import { CollectionActions } from "@/components/collections/collection-actions";
import { CollectionCover } from "@/components/collections/collection-cover";
import { CollectionDialogs } from "@/components/collections/collection-dialogs";
import { CollectionProducts } from "@/components/collections/collection-products";
import { ViewToggle } from "@/components/products/view-toggle";
import { BackLink } from "@/components/shared/back-link";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection } from "@/lib/queries/collections";
import { useSessionStore } from "@/lib/stores/session-store";
import { plural } from "@/lib/utils/format";
import { shareLink } from "@/lib/utils/share-link";
import { collectionUrl } from "@/lib/utils/store-links";

export function CollectionDetailScreen({ id }: { id: string }) {
  const router = useRouter();
  const domain = useSessionStore(
    (state) => state.session?.tenant?.domain ?? "",
  );
  const {
    data: collection,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useCollection(id);

  if (isPending) {
    return (
      <div role="status">
        <span className="sr-only">Cargando la colección</span>
        <Skeleton className="mb-3 h-5 w-28" />
        <Skeleton className="mb-6 h-32 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (!collection) {
    return isError ? (
      <EmptyState
        page
        icon={CircleAlert}
        title="No pudimos cargar la colección"
        description="Revisa tu conexión e inténtalo otra vez."
      >
        <Button
          variant="outline"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          {isFetching ? "Reintentando…" : "Reintentar"}
        </Button>
      </EmptyState>
    ) : (
      <EmptyState
        page
        icon={Layers}
        title="Esta colección no existe"
        description="Puede que la hayas eliminado o que el enlace esté incompleto."
      >
        <Button asChild>
          <Link href="/collections">Ver mis colecciones</Link>
        </Button>
      </EmptyState>
    );
  }

  return (
    <>
      <BackLink href="/collections">Colecciones</BackLink>
      <header className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-4">
        <CollectionCover
          collection={collection}
          sizes="128px"
          className="w-20 shrink-0 rounded-xl sm:w-32"
        />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight text-pretty break-words">
            {collection.name}
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            {plural(collection.productsCount, "producto", "productos")}
          </p>
        </div>
        <div className="flex w-full items-center gap-1.5 sm:w-auto">
          <AddProductsSheet collection={collection} />
          <Button
            variant="outline"
            size="lg"
            className="bg-card"
            onClick={() =>
              shareLink(collection.name, collectionUrl(domain, id))
            }
          >
            <Share2 /> Compartir
          </Button>
          <CollectionActions collection={collection} className="size-9" />
        </div>
      </header>

      {collection.productsCount > 0 && (
        <div className="mb-3 hidden justify-end md:flex">
          <ViewToggle />
        </div>
      )}
      <CollectionProducts key={id} id={id} />

      <CollectionDialogs
        collections={[collection]}
        onDeleted={() => router.replace("/collections")}
      />
    </>
  );
}
