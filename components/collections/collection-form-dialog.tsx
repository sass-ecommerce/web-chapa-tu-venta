"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { revalidateLogic, useForm, useStore } from "@tanstack/react-form";
import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CollectionCover } from "@/components/collections/collection-cover";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { UploadProgress } from "@/components/shared/upload-progress";
import { PHOTO_TYPES } from "@/lib/config/constants";
import {
  useCreateCollection,
  useUpdateCollection,
  type CoverChange,
} from "@/lib/queries/collections";
import type { Collection } from "@/lib/types/collection";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { photoProblem } from "@/lib/utils/photo";
import { collectionSchema } from "@/lib/validations/collection";

/** Crea una colección o, si recibe una, cambia su nombre y su portada. */
export function CollectionFormDialog({
  collection,
  onClose,
}: {
  collection?: Collection;
  onClose: () => void;
}) {
  const router = useRouter();
  const createMutation = useCreateCollection();
  const updateMutation = useUpdateCollection();
  const saving = createMutation.isPending || updateMutation.isPending;
  const { progress, cancel } = collection ? updateMutation : createMutation;

  const fileInput = useRef<HTMLInputElement>(null);
  const [cover, setCover] = useState<CoverChange>(undefined);
  const [localUrl, setLocalUrl] = useState<string | null>(null);
  useEffect(
    () => () => {
      if (localUrl) URL.revokeObjectURL(localUrl);
    },
    [localUrl],
  );

  const form = useForm({
    defaultValues: { name: collection?.name ?? "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: collectionSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) => save(value.name.trim()),
  });
  const name = useStore(form.store, (state) => state.values.name);
  const dirty = name !== (collection?.name ?? "") || cover !== undefined;

  const save = (newName: string) => {
    if (saving) return;
    if (collection) {
      if (!dirty) return onClose();
      updateMutation.mutate(
        { id: collection.id, name: newName, cover },
        {
          onSuccess: () => {
            toast.success("Colección guardada");
            onClose();
          },
          onError: ({ message }) =>
            toast.error(message, { description: "Tus cambios siguen aquí." }),
        },
      );
      return;
    }
    createMutation.mutate(
      { name: newName, cover },
      {
        onSuccess: ({ id, coverFailed }) => {
          if (coverFailed) {
            toast.warning("La colección se creó, pero sin portada.", {
              description: "Puedes agregarla desde “Editar nombre y portada”.",
            });
          } else {
            toast.success("Colección creada. Ahora agrega sus productos.");
          }
          onClose();
          router.push(`/collections/${id}`);
        },
        onError: ({ message }) => toast.error(message),
      },
    );
  };

  const pickCover = (file?: File) => {
    if (!file) return;
    const problem = photoProblem(file);
    if (problem) return void toast.error(problem);
    setCover(file);
    setLocalUrl(URL.createObjectURL(file));
  };

  const coverUrl =
    cover === undefined
      ? (collection?.coverImageUrl ?? null)
      : cover && localUrl;

  return (
    <Dialog open onOpenChange={(next) => !next && !saving && onClose()}>
      <DialogContent
        className="gap-5 sm:max-w-md"
        // Un clic afuera no debe borrar lo que ya se escribió.
        onInteractOutside={(event) => dirty && event.preventDefault()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (!saving) pickCover(event.dataTransfer.files[0]);
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-bold">
            {collection ? "Editar colección" : "Nueva colección"}
          </DialogTitle>
          <DialogDescription>
            {collection
              ? "El cambio se ve también en tu tienda."
              : "Un grupo de productos con su propio enlace para compartir."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="collection-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <FieldGroup>
            <form.Field name="name">
              {(field) => {
                const invalid = field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor="collection-name">Nombre</FieldLabel>
                    <Input
                      id="collection-name"
                      placeholder="Ej. Ofertas de verano"
                      className="bg-card h-10"
                      value={field.state.value}
                      disabled={saving}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                      aria-invalid={invalid}
                      aria-describedby={
                        invalid ? "collection-name-error" : undefined
                      }
                    />
                    <FieldError
                      id="collection-name-error"
                      errors={field.state.meta.errors.slice(0, 1)}
                    />
                  </Field>
                );
              }}
            </form.Field>

            <div role="group" aria-labelledby="collection-cover-label">
              <p
                id="collection-cover-label"
                className="mb-2 text-sm font-medium"
              >
                Portada{" "}
                <span className="text-muted-foreground font-normal">
                  opcional
                </span>
              </p>
              <div className="flex items-center gap-4">
                <CollectionCover
                  collection={{
                    name,
                    coverImageUrl: coverUrl,
                    previewImageUrls: collection?.previewImageUrls ?? [],
                  }}
                  sizes="112px"
                  className="w-28 shrink-0"
                />
                <div className="flex flex-col items-start gap-2">
                  <input
                    ref={fileInput}
                    type="file"
                    hidden
                    accept={PHOTO_TYPES.join(",")}
                    data-testid="cover-input"
                    onChange={(event) => {
                      pickCover(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="bg-card"
                    disabled={saving}
                    onClick={() => fileInput.current?.click()}
                  >
                    <ImagePlus /> {coverUrl ? "Cambiar foto" : "Elegir foto"}
                  </Button>
                  {coverUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={saving}
                      onClick={() =>
                        setCover(collection?.coverImageUrl ? null : undefined)
                      }
                    >
                      <Trash2 /> Quitar foto
                    </Button>
                  )}
                  <p className="text-muted-foreground text-xs">
                    Sin foto usamos un collage de sus productos, si hay al menos
                    4 con foto.
                  </p>
                </div>
              </div>
            </div>
          </FieldGroup>
        </form>

        {progress !== null && (
          <UploadProgress label="Subiendo portada…" value={progress} />
        )}

        <DialogFooter>
          <Button
            variant="outline"
            disabled={saving && progress === null}
            onClick={progress === null ? onClose : cancel}
          >
            {progress === null ? "Cancelar" : "Cancelar subida"}
          </Button>
          <Button
            type="submit"
            form="collection-form"
            className="font-bold"
            disabled={saving}
          >
            {saving ? "Guardando…" : collection ? "Guardar" : "Crear colección"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
