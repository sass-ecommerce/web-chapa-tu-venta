"use client";

import { Share2 } from "lucide-react";

import { FormSection } from "@/components/products/form-section";
import { StoreLogo } from "@/components/shared/store-logo";
import { Button } from "@/components/ui/button";
import { STORE_WEB_DOMAIN } from "@/lib/config/constants";
import type { Tenant } from "@/lib/types/session";
import { shareLink } from "@/lib/utils/share-link";
import { storeUrl } from "@/lib/utils/store-links";

/** El nombre y la dirección son fijos. El logo, por ahora, se cambia en la app. */
export function StoreSection({ tenant }: { tenant: Tenant }) {
  return (
    <FormSection title="Tu tienda">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <StoreLogo store={tenant} className="size-24 rounded-xl text-2xl" />
        <div className="flex min-w-0 flex-1 basis-60 flex-col items-start gap-3">
          <div className="max-w-full">
            <p className="font-bold break-words">{tenant.name}</p>
            <p className="text-muted-foreground text-sm break-all">
              {tenant.domain}.{STORE_WEB_DOMAIN}
            </p>
            <p className="text-muted-foreground mt-2 text-sm">
              Por ahora, el logo se cambia desde la app.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => shareLink(tenant.name, storeUrl(tenant.domain))}
            >
              <Share2 /> Compartir tienda
            </Button>
          </div>
        </div>
      </div>
    </FormSection>
  );
}
