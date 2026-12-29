"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

import type { ProductImage } from "@/lib/types/product";
import { cn } from "@/lib/utils/utils";

export function ProductGallery({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [selectedId, setSelectedId] = useState<string>();
  const current = images.find(({ id }) => id === selectedId) ?? images[0];

  return (
    <div data-slot="product-gallery">
      <div className="bg-muted relative grid aspect-square place-items-center overflow-hidden rounded-xl border">
        {current?.url ? (
          <Image
            src={current.url}
            alt={name}
            fill
            preload
            sizes="(min-width: 1024px) 500px, 95vw"
            className="object-cover"
          />
        ) : (
          <p className="text-muted-foreground flex flex-col items-center gap-2 text-sm">
            <ImageOff aria-hidden className="size-8 opacity-60" />
            Sin fotos
          </p>
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-6 gap-2">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setSelectedId(image.id)}
                aria-label={`Ver la foto ${index + 1}`}
                aria-pressed={image.id === current.id}
                className={cn(
                  "bg-muted focus-visible:ring-ring/50 relative block aspect-square w-full overflow-hidden rounded-lg border-2 outline-none focus-visible:ring-3",
                  image.id === current.id
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                {image.url && (
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
