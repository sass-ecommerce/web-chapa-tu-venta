"use client";

import { toast } from "sonner";

import { CollectionFormDialog } from "@/components/collections/collection-form-dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDeleteCollections } from "@/lib/queries/collections";
import { useCollectionsStore } from "@/lib/stores/collections-store";
import type { Collection } from "@/lib/types/collection";

/** El formulario y la confirmación de borrado: los usan la lista y el detalle. */
export function CollectionDialogs({
  collections,
  onDeleted,
}: {
  collections: Collection[];
  onDeleted?: () => void;
}) {
  const { editing, deletingIds, setEditing, setDeletingIds, clearSelected } =
    useCollectionsStore();
  const deleteMutation = useDeleteCollections();
  const edited = collections.find(({ id }) => id === editing);
  const names = collections
    .filter(({ id }) => deletingIds.includes(id))
    .map(({ name }) => name);

  const confirmDelete = () =>
    deleteMutation.mutate(deletingIds, {
      onSuccess: () => {
        toast.success(
          deletingIds.length === 1
            ? "Colección eliminada"
            : `${deletingIds.length} colecciones eliminadas`,
        );
        setDeletingIds([]);
        clearSelected();
        onDeleted?.();
      },
      onError: () => toast.error("No se pudo eliminar. Inténtalo de nuevo."),
    });

  return (
    <>
      {(editing === "new" || edited) && (
        <CollectionFormDialog
          key={editing}
          collection={edited}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={deletingIds.length > 0}
        title={
          deletingIds.length === 1
            ? "¿Eliminar esta colección?"
            : `¿Eliminar ${deletingIds.length} colecciones?`
        }
        description={
          names.length === 1
            ? `“${names[0]}” y su enlace dejarán de funcionar en tu tienda. Sus productos siguen en tu catálogo.`
            : "Sus enlaces dejarán de funcionar en tu tienda. Los productos siguen en tu catálogo."
        }
        pending={deleteMutation.isPending}
        onCancel={() => setDeletingIds([])}
        onConfirm={confirmDelete}
      />
    </>
  );
}
