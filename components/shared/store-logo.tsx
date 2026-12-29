import Image from "next/image";

import type { Tenant } from "@/lib/types/session";
import { initials } from "@/lib/utils/format";
import { cn } from "@/lib/utils/utils";

/** El logo de la tienda o, si no tiene, sus iniciales. */
export function StoreLogo({
  store: { name, logoUrl },
  className,
}: {
  store: Pick<Tenant, "name" | "logoUrl">;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-slot="store-logo"
      className={cn(
        "bg-tag text-tag-foreground relative grid shrink-0 place-items-center overflow-hidden font-bold",
        className,
      )}
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
