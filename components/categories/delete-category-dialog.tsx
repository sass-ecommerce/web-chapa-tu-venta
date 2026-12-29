"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDeleteCategory } from "@/lib/queries/categories";
import { useProductsStore } from "@/lib/stores/products-store";
import type { Category } from "@/lib/types/category";
import { plural } from "@/lib/utils/format";

export function DeleteCategoryDialog({
  category,
  onClose,
}: {
  category: Category;
  onClose: () => void;
}) {
  const deleteMutation = useDeleteCategory();
  const blocked = category.childrenCount > 0;

  const confirmDelete = () =>
    deleteMutation.mutate(category.id, {
      onSuccess: () => {
        // La lista de productos no puede quedar filtrada por algo que no existe.
        const products = useProductsStore.getState();
        if (products.categoryId === category.id) products.setCategoryId(null);
        toast.success("Categoría eliminada");
        onClose();
      },
      onError: () => toast.error("No se pudo eliminar. Inténtalo de nuevo."),
    });

  return (
    <ConfirmDialog
      open
      title={
        blocked ? "Todavía no se puede eliminar" : "¿Eliminar esta categoría?"
      }
      description={
        blocked
          ? `“${category.name}” tiene ${plural(category.childrenCount, "subcategoría", "subcategorías")}. Elimina primero lo que está dentro.`
          : `“${category.name}” dejará de verse en tu tienda. Sus productos no se eliminan, pero tendrás que asignarles otra categoría.`
      }
      cancelLabel={blocked ? "Entendido" : "Cancelar"}
      pending={deleteMutation.isPending}
      onCancel={onClose}
      onConfirm={blocked ? undefined : confirmDelete}
    />
  );
}
