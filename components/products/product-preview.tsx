import Image from "next/image";
import { ImageOff } from "lucide-react";

import { formatPrice } from "@/lib/utils/format";
import { parsePrice, type ProductFormValues } from "@/lib/utils/product-form";
import { cn } from "@/lib/utils/utils";

/** La tarjeta que ve el comprador. La tienda siempre es clara. */
export function ProductPreview({
  values,
  category,
}: {
  values: ProductFormValues;
  category?: string;
}) {
  const price = parsePrice(values.price);
  const cover = values.photos[0]?.url;

  return (
    <aside aria-label="Vista previa" data-slot="product-preview">
      <p className="mb-2.5 text-sm font-bold">Así se verá en tu tienda</p>
      <div className="rounded-xl border bg-gray-50 p-5 lg:px-8">
        <div
          className={cn(
            "mx-auto max-w-60 overflow-hidden rounded-xl border border-gray-200 bg-white transition-opacity",
            !values.isActive && "opacity-45",
          )}
        >
          <div className="relative grid aspect-square place-items-center bg-gray-100">
            {cover ? (
              <Image
                src={cover}
                alt=""
                fill
                sizes="240px"
                className="object-cover"
              />
            ) : (
              <ImageOff aria-hidden className="size-8 text-gray-400" />
            )}
          </div>
          <div className="space-y-1.5 p-4">
            <p className="truncate text-xs tracking-wide text-gray-500 uppercase">
              {category ?? "Categoría"}
            </p>
            <p
              className={cn(
                "line-clamp-2 text-sm leading-snug font-semibold break-words",
                values.name.trim() ? "text-gray-900" : "text-gray-500",
              )}
            >
              {values.name.trim() || "Nombre del producto"}
            </p>
            <p className="truncate text-lg font-bold text-gray-900">
              {formatPrice(price > 0 ? price : 0)}
            </p>
          </div>
        </div>
      </div>
      {!values.isActive && (
        <p className="text-muted-foreground mt-2.5 text-xs">
          Está pausado: tus clientes no lo verán hasta que lo muestres.
        </p>
      )}
    </aside>
  );
}
