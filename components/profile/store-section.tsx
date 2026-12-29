"use client";

import { useRef } from "react";
import { ImagePlus, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { FormSection } from "@/components/products/form-section";
import { StoreLogo } from "@/components/shared/store-logo";
import { Button } from "@/components/ui/button";
import { PHOTO_TYPES, STORE_WEB_DOMAIN } from "@/lib/config/constants";
import { useUpdateStoreLogo } from "@/lib/queries/account";
import type { Tenant } from "@/lib/types/session";
import { shareLink } from "@/lib/utils/share-link";
import { storeUrl } from "@/lib/utils/store-links";
import { cn } from "@/lib/utils/utils";

/** La API solo deja cambiar el logo: el nombre y la dirección son fijos. */
export function StoreSection({ tenant }: { tenant: Tenant }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const logoMutation = useUpdateStoreLogo();

  const changeLogo = (file?: File | null) => {
    if (file === undefined) return;
    if (file && !PHOTO_TYPES.includes(file.type)) {
      toast.error("El logo debe ser una foto JPG, PNG o WebP.");
      return;
    }
    logoMutation.mutate(file, {
      onSuccess: () =>
        toast.success(file ? "Logo actualizado" : "Logo quitado"),
      onError: () =>
        toast.error("No se pudo cambiar el logo. Inténtalo de nuevo."),
    });
  };

  return (
    <FormSection title="Tu tienda">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <StoreLogo
          store={tenant}
          className={cn(
            "size-24 rounded-xl text-2xl transition-opacity",
            logoMutation.isPending && "animate-pulse opacity-60",
          )}
        />
        <div className="flex min-w-0 flex-1 basis-60 flex-col items-start gap-3">
          <div className="max-w-full">
            <p className="font-bold break-words">{tenant.name}</p>
            <p className="text-muted-foreground text-sm break-all">
              {tenant.domain}.{STORE_WEB_DOMAIN}
            </p>
          </div>
          <input
            ref={fileInput}
            type="file"
            hidden
            accept={PHOTO_TYPES.join(",")}
            data-testid="logo-input"
            onChange={(event) => {
              changeLogo(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={logoMutation.isPending}
              onClick={() => fileInput.current?.click()}
            >
              <ImagePlus />
              {logoMutation.isPending
                ? "Guardando…"
                : tenant.logoUrl
                  ? "Cambiar logo"
                  : "Subir logo"}
            </Button>
            <Button
              variant="outline"
              onClick={() => shareLink(tenant.name, storeUrl(tenant.domain))}
            >
              <Share2 /> Compartir tienda
            </Button>
            {tenant.logoUrl && (
              <Button
                variant="ghost"
                disabled={logoMutation.isPending}
                onClick={() => changeLogo(null)}
              >
                <Trash2 /> Quitar logo
              </Button>
            )}
          </div>
        </div>
      </div>
    </FormSection>
  );
}
