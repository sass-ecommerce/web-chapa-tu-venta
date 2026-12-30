import Image from "next/image";
import { ImageOff } from "lucide-react";

import type { Product, ProductImage } from "@/lib/types/product";
import { cn } from "@/lib/utils/utils";

/** Foto principal del producto en un cuadrado; sin foto, un hueco neutro. */
export function ProductPhoto({
  product,
  sizes,
  className,
}: {
  product: Pick<Product, "name"> & {
    images: Pick<ProductImage, "url" | "isPrimary">[];
  };
  sizes: string;
  className?: string;
}) {
  const image =
    product.images.find((candidate) => candidate.isPrimary) ??
    product.images[0];

  return (
    <span
      data-slot="product-photo"
      className={cn(
        "bg-muted relative block aspect-square shrink-0 overflow-hidden rounded-lg",
        className,
      )}
    >
      {image?.url ? (
        <Image
          src={image.url}
          alt=""
          fill
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <span className="text-muted-foreground absolute inset-0 grid place-items-center">
          <ImageOff aria-hidden className="size-1/3 max-w-7 opacity-60" />
          <span className="sr-only">Sin foto</span>
        </span>
      )}
    </span>
  );
}
