"use client";

import { Ellipsis, ExternalLink, Pencil, Share2, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCollectionsStore } from "@/lib/stores/collections-store";
import { useSessionStore } from "@/lib/stores/session-store";
import type { Collection } from "@/lib/types/collection";
import { shareLink } from "@/lib/utils/share-link";
import { collectionUrl } from "@/lib/utils/store-links";

export function CollectionActions({
  collection,
  className,
}: {
  collection: Collection;
  className?: string;
}) {
  const domain = useSessionStore(
    (state) => state.session?.tenant?.domain ?? "",
  );
  const { setEditing, setDeletingIds } = useCollectionsStore();
  const url = collectionUrl(domain, collection.id);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Acciones de ${collection.name}`}
          className={className}
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onSelect={() => setEditing(collection.id)}>
          <Pencil /> Editar nombre y portada
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => shareLink(collection.name, url)}>
          <Share2 /> Compartir
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink /> Ver en mi tienda
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => setDeletingIds([collection.id])}
        >
          <Trash2 /> Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
