import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import type { Product } from "@/lib/types/product";

export function DeleteProductsDialog({
  products,
  ...dialog
}: {
  products: Product[];
  open: boolean;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const single = products.length === 1;

  return (
    <ConfirmDialog
      {...dialog}
      title={
        single
          ? "¿Eliminar este producto?"
          : `¿Eliminar ${products.length} productos?`
      }
      description={`${single ? `“${products[0].name}” saldrá` : "Saldrán"} de tu catálogo y de tu tienda. No se puede deshacer.`}
    />
  );
}
