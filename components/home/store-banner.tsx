import { ExternalLink, Share2 } from "lucide-react";

import { StoreLogo } from "@/components/shared/store-logo";
import { Button } from "@/components/ui/button";
import { STORE_WEB_DOMAIN } from "@/lib/config/constants";
import type { Tenant } from "@/lib/types/session";
import { shareLink } from "@/lib/utils/share-link";
import { storeUrl } from "@/lib/utils/store-links";

/** El enlace de la tienda como una etiqueta grande: es lo que más se comparte. */
export function StoreBanner({ tenant }: { tenant: Tenant }) {
  const url = storeUrl(tenant.domain);

  return (
    <section
      aria-label="Tu tienda"
      className="price-tag bg-tag mb-5 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-xl py-5 pr-5 pl-9 [--cut:1.4rem] sm:pl-11"
    >
      <StoreLogo store={tenant} className="bg-card size-14 rounded-xl" />
      <div className="min-w-0 flex-1 basis-52">
        <p className="truncate font-extrabold">{tenant.name}</p>
        <p className="text-tag-foreground text-sm font-medium break-all">
          {tenant.domain}.{STORE_WEB_DOMAIN}
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          size="lg"
          className="px-3.5 font-bold"
          onClick={() => shareLink(tenant.name, url)}
        >
          <Share2 /> Compartir
        </Button>
        <Button asChild size="lg" variant="outline" className="bg-card">
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink /> Ver tienda
          </a>
        </Button>
      </div>
    </section>
  );
}
