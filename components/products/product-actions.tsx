"use client";

import Link from "next/link";
import {
  Ellipsis,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSetProductActive } from "@/lib/queries/products";
import { useSessionStore } from "@/lib/stores/session-store";
import type { Product } from "@/lib/types/product";
import { productUrl } from "@/lib/utils/store-links";

export function ProductActions({
  product,
  onDelete,
  className,
}: {
  product: Product;
  onDelete: () => void;
  className?: string;
}) {
  const domain = useSessionStore(
    (state) => state.session?.tenant?.domain ?? "",
  );
  const setActive = useSetProductActive();
  const url = productUrl(domain, product.id);

  const toggleActive = () => {
    const isActive = !product.isActive;
    setActive.mutate(
      { id: product.id, isActive },
      {
        onSuccess: () =>
          toast.success(
            isActive
              ? "Producto visible en tu tienda"
              : "Producto pausado: ya no se muestra en tu tienda",
          ),
        onError: () => toast.error("No se pudo guardar. Inténtalo de nuevo."),
      },
    );
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    } catch {
      toast.error("Tu navegador no dejó copiar el enlace.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Acciones de ${product.name}`}
          className={className}
        >
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem asChild>
          <Link href={`/products/${product.id}/edit`}>
            <Pencil /> Editar
          </Link>
        </DropdownMenuItem>
        {product.isActive && (
          <>
            <DropdownMenuItem asChild>
              <a href={url} target="_blank" rel="noreferrer">
                <ExternalLink /> Ver en mi tienda
              </a>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={copyLink}>
              <Link2 /> Copiar enlace
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem onSelect={toggleActive}>
          {product.isActive ? <EyeOff /> : <Eye />}
          {product.isActive ? "Pausar" : "Mostrar en mi tienda"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 /> Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
