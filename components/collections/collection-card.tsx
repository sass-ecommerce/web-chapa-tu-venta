"use client";

import Link from "next/link";

import { CollectionActions } from "@/components/collections/collection-actions";
import { CollectionCover } from "@/components/collections/collection-cover";
import { Checkbox } from "@/components/ui/checkbox";
import { useCollectionsStore } from "@/lib/stores/collections-store";
import type { Collection } from "@/lib/types/collection";
import { plural } from "@/lib/utils/format";
import { cn } from "@/lib/utils/utils";

/** Las hojas que asoman detrás dicen "aquí hay varios", igual que en la app. */
export function CollectionCard({ collection }: { collection: Collection }) {
  const { selectedIds, toggleSelected } = useCollectionsStore();
  const selected = selectedIds.includes(collection.id);

  return (
    <li data-slot="collection-card" className="group relative">
      <span
        aria-hidden
        className="bg-card absolute inset-0 -translate-x-0.5 translate-y-1 -rotate-3 rounded-xl border transition-transform group-hover:-rotate-4 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="bg-card absolute inset-0 translate-x-0.5 translate-y-0.5 rotate-2 rounded-xl border transition-transform group-hover:rotate-3 motion-reduce:transition-none"
      />
      <div
        className={cn(
          "bg-card relative rounded-xl border p-2 transition-colors",
          selected && "border-primary",
        )}
      >
        <CollectionCover
          collection={collection}
          sizes="(min-width: 1024px) 250px, 45vw"
        />
        <label className="absolute top-2 left-2 z-10 grid size-10 place-items-center">
          <Checkbox
            aria-label={`Seleccionar ${collection.name}`}
            checked={selected}
            onCheckedChange={() => toggleSelected(collection.id)}
            className="bg-card dark:bg-card size-5"
          />
        </label>
        <div className="flex items-center gap-1 pt-2 pl-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold" title={collection.name}>
              <Link
                href={`/collections/${collection.id}`}
                className="focus-visible:after:ring-ring/50 outline-none after:absolute after:inset-0 after:rounded-xl hover:underline focus-visible:after:ring-3"
              >
                {collection.name}
              </Link>
            </p>
            <p className="text-muted-foreground text-xs tabular-nums">
              {plural(collection.productsCount, "producto", "productos")}
            </p>
          </div>
          <div className="relative z-10">
            <CollectionActions collection={collection} />
          </div>
        </div>
      </div>
    </li>
  );
}
