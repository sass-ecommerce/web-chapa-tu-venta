"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ImageOff, ImagePlus, Star, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { UPLOADS_ENABLED } from "@/lib/api/uploads";
import { MAX_PRODUCT_PHOTOS, PHOTO_TYPES } from "@/lib/config/constants";
import type { ProductFormPhoto } from "@/lib/utils/product-form";
import { cn } from "@/lib/utils/utils";

export function PhotosField({
  photos,
  onChange,
  disabled,
}: {
  photos: ProductFormPhoto[];
  onChange: (
    update: (photos: ProductFormPhoto[]) => ProductFormPhoto[],
  ) => void;
  disabled?: boolean;
}) {
  const dndId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dropping, setDropping] = useState(false);
  const objectUrls = useRef<string[]>([]);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // La espera deja deslizar la página sin arrastrar una foto sin querer.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.splice(0).forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const addFiles = (files: File[]) => {
    const valid = files.filter((file) => PHOTO_TYPES.includes(file.type));
    if (valid.length < files.length) {
      toast.error("Solo se pueden subir fotos JPG, PNG o WebP.", {
        description: files
          .filter((file) => !valid.includes(file))
          .map((file) => file.name)
          .join(", "),
      });
    }
    const accepted = valid.slice(0, MAX_PRODUCT_PHOTOS - photos.length);
    if (accepted.length < valid.length) {
      toast.error(`Puedes tener hasta ${MAX_PRODUCT_PHOTOS} fotos.`, {
        description: `No se agregaron ${valid.length - accepted.length}.`,
      });
    }
    if (accepted.length === 0) return;
    const added = accepted.map((file) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.push(url);
      return { key: crypto.randomUUID(), url, file };
    });
    onChange((current) => [...current, ...added]);
  };

  const remove = (index: number) => {
    const removed = photos[index];
    onChange((current) => current.filter(({ key }) => key !== removed.key));
    toast("Foto quitada", {
      action: {
        label: "Deshacer",
        onClick: () =>
          onChange((current) =>
            current.length >= MAX_PRODUCT_PHOTOS ||
            current.some(({ key }) => key === removed.key)
              ? current
              : current.toSpliced(index, 0, removed),
          ),
      },
    });
  };

  const move = (from: number, to: number) =>
    onChange((current) => arrayMove(current, from, to));

  const position = (id: string | number) =>
    photos.findIndex(({ key }) => key === id) + 1;

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      move(position(active.id) - 1, position(over.id) - 1);
    }
  };

  const canAdd = UPLOADS_ENABLED && photos.length < MAX_PRODUCT_PHOTOS;

  return (
    <div
      data-slot="photos-field"
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDropping(UPLOADS_ENABLED && !disabled);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) {
          setDropping(false);
        }
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDropping(false);
        if (UPLOADS_ENABLED && !disabled)
          addFiles([...event.dataTransfer.files]);
      }}
    >
      <input
        ref={input}
        type="file"
        accept={PHOTO_TYPES.join(",")}
        multiple
        hidden
        data-testid="photo-input"
        onChange={(event) => {
          addFiles([...(event.target.files ?? [])]);
          // Permite volver a elegir el mismo archivo.
          event.target.value = "";
        }}
      />
      <DndContext
        id={dndId}
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
        accessibility={{
          screenReaderInstructions: {
            draggable:
              "Para mover la foto pulsa espacio, usa las flechas y pulsa espacio otra vez para soltarla. Escape cancela.",
          },
          announcements: {
            onDragStart: ({ active }) =>
              `Moviendo la foto ${position(active.id)}.`,
            onDragOver: ({ over }) =>
              over ? `Sobre la posición ${position(over.id)}.` : undefined,
            onDragEnd: ({ over }) =>
              over
                ? `Foto en la posición ${position(over.id)}.`
                : "La foto quedó donde estaba.",
            onDragCancel: () => "Movimiento cancelado.",
          },
        }}
      >
        <SortableContext
          items={photos.map(({ key }) => key)}
          strategy={rectSortingStrategy}
          disabled={disabled}
        >
          <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {photos.map((photo, index) => (
              <PhotoTile
                key={photo.key}
                photo={photo}
                index={index}
                total={photos.length}
                onRemove={() => remove(index)}
                onMakeCover={() => move(index, 0)}
              />
            ))}
            {canAdd && (
              <li className={cn(photos.length === 0 && "col-span-full")}>
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className={cn(
                    "border-input hover:border-primary hover:bg-tag focus-visible:ring-ring/50 flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-sm transition-colors outline-none focus-visible:ring-3 disabled:opacity-50",
                    photos.length === 0 ? "py-10" : "aspect-square",
                    dropping && "border-primary bg-tag",
                  )}
                >
                  <ImagePlus aria-hidden className="text-primary size-6" />
                  <span className="font-semibold">Añadir fotos</span>
                  {photos.length === 0 && (
                    <span className="text-muted-foreground px-4 text-xs">
                      Arrástralas aquí o elígelas de tu equipo. JPG, PNG o WebP.
                    </span>
                  )}
                </button>
              </li>
            )}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function PhotoTile({
  photo,
  index,
  total,
  onRemove,
  onMakeCover,
}: {
  photo: ProductFormPhoto;
  index: number;
  total: number;
  onRemove: () => void;
  onMakeCover: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: photo.key });
  const cover = index === 0;

  return (
    <li
      ref={setNodeRef}
      data-slot="photo-tile"
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("group relative", isDragging && "z-10 opacity-80")}
    >
      <div
        {...attributes}
        {...listeners}
        aria-roledescription="foto que se puede mover"
        aria-label={`Foto ${index + 1} de ${total}${cover ? ", portada" : ""}`}
        className="bg-muted focus-visible:ring-ring relative aspect-square cursor-grab touch-manipulation overflow-hidden rounded-lg outline-none focus-visible:ring-3 active:cursor-grabbing"
      >
        {photo.url ? (
          <Image
            src={photo.url}
            alt=""
            fill
            sizes="(min-width: 640px) 160px, 30vw"
            draggable={false}
            className="object-cover"
          />
        ) : (
          <ImageOff
            aria-hidden
            className="text-muted-foreground absolute inset-0 m-auto size-6"
          />
        )}
      </div>
      {cover && (
        <span className="bg-primary text-primary-foreground pointer-events-none absolute bottom-1.5 left-1.5 rounded-md px-2 py-0.5 text-xs font-bold">
          Portada
        </span>
      )}
      <Button
        type="button"
        size="icon-sm"
        variant="outline"
        aria-label={`Quitar la foto ${index + 1}`}
        onClick={onRemove}
        className="bg-card dark:bg-card absolute top-1.5 right-1.5"
      >
        <X />
      </Button>
      {!cover && (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          title="Usar como portada"
          aria-label={`Usar la foto ${index + 1} como portada`}
          onClick={onMakeCover}
          // Con mouse aparece al pasar; en pantallas táctiles siempre se ve.
          className="bg-card dark:bg-card absolute bottom-1.5 left-1.5 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
        >
          <Star />
        </Button>
      )}
    </li>
  );
}
