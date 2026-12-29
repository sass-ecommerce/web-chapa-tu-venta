import Image from "next/image";

import type { Collection } from "@/lib/types/collection";
import { cn } from "@/lib/utils/utils";

/**
 * La misma regla que la app: la foto propia; si no hay, un collage con 4 de sus
 * productos; y si no alcanzan, la inicial.
 */
export function CollectionCover({
  collection: { name, coverImageUrl, previewImageUrls },
  sizes,
  className,
}: {
  collection: Pick<Collection, "name" | "coverImageUrl" | "previewImageUrls">;
  sizes: string;
  className?: string;
}) {
  const collage = !coverImageUrl && previewImageUrls.length >= 4;

  return (
    <span
      data-slot="collection-cover"
      className={cn(
        "bg-muted @container relative block aspect-square overflow-hidden rounded-lg",
        className,
      )}
    >
      {coverImageUrl ? (
        <Image
          src={coverImageUrl}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : collage ? (
        <span className="absolute inset-0 grid grid-cols-2 gap-0.5">
          {previewImageUrls.slice(0, 4).map((url, index) => (
            <span key={index} className="relative">
              <Image
                src={url}
                alt=""
                fill
                sizes={sizes}
                className="object-cover"
              />
            </span>
          ))}
        </span>
      ) : (
        <span
          aria-hidden
          className="from-primary to-chart-4 text-primary-foreground absolute inset-0 grid place-items-center bg-linear-to-br text-[30cqw] font-extrabold"
        >
          {name.trim().charAt(0).toUpperCase() || "#"}
        </span>
      )}
    </span>
  );
}
