"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { revalidateLogic, useForm, useStore } from "@tanstack/react-form";
import { toast } from "sonner";

import { AttributesField } from "@/components/products/attributes-field";
import { CategoryPicker } from "@/components/products/category-picker";
import {
  ChangedMark,
  FormSection,
  PreviousValue,
} from "@/components/products/form-section";
import { PhotosField } from "@/components/products/photos-field";
import { ProductPreview } from "@/components/products/product-preview";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { UploadProgress } from "@/components/shared/upload-progress";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MAX_PRODUCT_PHOTOS } from "@/lib/config/constants";
import { useLeaveGuard } from "@/lib/hooks/use-leave-guard";
import { useCategories } from "@/lib/queries/categories";
import { useCreateProduct, useUpdateProduct } from "@/lib/queries/products";
import type { Product } from "@/lib/types/product";
import { categoryTrail, trailLabel } from "@/lib/utils/category-tree";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { formatPrice, plural } from "@/lib/utils/format";
import {
  describeChanges,
  findChanges,
  toFormValues,
  type ProductChange,
  type ProductFormValues,
} from "@/lib/utils/product-form";
import { cn } from "@/lib/utils/utils";
import { productSchema } from "@/lib/validations/product";

/** Crea un producto o, si recibe uno, lo edita. */
export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { data: categories = [] } = useCategories();
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct(product?.id ?? "");
  const [initial] = useState(() => toFormValues(product));

  const form = useForm({
    defaultValues: initial,
    // Los errores salen al guardar y desde ahí se actualizan al escribir.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: productSchema },
    onSubmit: ({ value }) => save(value),
    onSubmitInvalid: focusFirstError,
  });
  const values = useStore(form.store, (state) => state.values);
  const attempted = useStore(
    form.store,
    (state) => state.submissionAttempts > 0,
  );
  const canSubmit = useStore(form.store, (state) => state.canSubmit);

  const changes = findChanges(values, initial);
  const changed = (change: ProductChange) =>
    product !== undefined && changes.includes(change);
  // isSuccess mantiene el formulario bloqueado mientras se abre la ficha.
  const saving = [createMutation, updateMutation].some(
    (mutation) => mutation.isPending || mutation.isSuccess,
  );
  const { progress, cancel } = product ? updateMutation : createMutation;
  const uploading = progress !== null;
  const { createdId } = createMutation;
  const guard = useLeaveGuard(changes.length > 0 && (!saving || uploading));

  const save = (value: ProductFormValues) => {
    if (product) {
      updateMutation.mutate(
        { values: value, changes: findChanges(value, initial) },
        {
          onSuccess: () => {
            toast.success("Cambios guardados");
            guard.leave(() => router.replace(`/products/${product.id}`));
          },
          onError: ({ message }) =>
            toast.error(message, { description: "Tus cambios siguen aquí." }),
        },
      );
      return;
    }
    createMutation.mutate(value, {
      onSuccess: ({ id }) => {
        toast.success("Producto creado");
        guard.leave(() => router.replace(`/products/${id}`));
      },
      onError: ({ message }) => toast.error(message),
    });
  };

  const trail = categoryTrail(categories, values.categoryId);
  const previousTrail = categoryTrail(categories, initial.categoryId);
  const hasBar = product === undefined || changes.length > 0;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_19rem] lg:gap-8">
        <fieldset
          disabled={saving}
          className="flex min-w-0 flex-col gap-4 disabled:opacity-70"
        >
          <legend className="sr-only">Datos del producto</legend>

          <FormSection title="Información">
            <FieldGroup>
              <form.Field name="name">
                {(field) => {
                  const invalid = field.state.meta.errors.length > 0;
                  return (
                    <Field data-invalid={invalid}>
                      <div className="flex justify-between gap-3">
                        <FieldLabel htmlFor="name">Nombre</FieldLabel>
                        {changed("name") && <ChangedMark />}
                      </div>
                      <Input
                        id="name"
                        placeholder="Ej. Cartera de cuerina negra"
                        className="bg-card h-10"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        aria-describedby={invalid ? "name-error" : undefined}
                      />
                      <FieldError
                        id="name-error"
                        errors={field.state.meta.errors.slice(0, 1)}
                      />
                      {changed("name") && (
                        <PreviousValue>{initial.name}</PreviousValue>
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="categoryId">
                {(field) => {
                  const invalid = field.state.meta.errors.length > 0;
                  return (
                    <Field data-invalid={invalid}>
                      <div className="flex justify-between gap-3">
                        <FieldLabel htmlFor="category">Categoría</FieldLabel>
                        {changed("categoryId") && <ChangedMark />}
                      </div>
                      <CategoryPicker
                        id="category"
                        value={field.state.value}
                        onChange={field.handleChange}
                        onBlur={field.handleBlur}
                        disabled={saving}
                        invalid={invalid}
                        describedBy={invalid ? "category-error" : undefined}
                      />
                      <FieldError
                        id="category-error"
                        errors={field.state.meta.errors.slice(0, 1)}
                      />
                      {changed("categoryId") && (
                        <PreviousValue>
                          {trailLabel(previousTrail) || "Sin categoría"}
                        </PreviousValue>
                      )}
                    </Field>
                  );
                }}
              </form.Field>

              <form.Field name="description">
                {(field) => (
                  <Field>
                    <div className="flex justify-between gap-3">
                      <FieldLabel htmlFor="description">
                        Descripción
                        <span className="text-muted-foreground font-normal">
                          opcional
                        </span>
                      </FieldLabel>
                      {changed("description") && <ChangedMark />}
                    </div>
                    <Textarea
                      id="description"
                      placeholder="Material, medidas, qué incluye…"
                      className="bg-card max-h-72 min-h-24"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                      onBlur={field.handleBlur}
                    />
                    {changed("description") && !values.description.trim() && (
                      <FieldDescription>
                        Sin descripción, la pestaña “Descripción” no se mostrará
                        en tu tienda.
                      </FieldDescription>
                    )}
                  </Field>
                )}
              </form.Field>
            </FieldGroup>
          </FormSection>

          <FormSection
            title="Fotos"
            hint={`${values.photos.length} de ${MAX_PRODUCT_PHOTOS}. La primera es la portada; arrástralas para ordenarlas.`}
            changed={changed("images")}
          >
            <form.Field name="photos">
              {(field) => (
                <PhotosField
                  photos={field.state.value}
                  onChange={field.handleChange}
                  disabled={saving}
                />
              )}
            </form.Field>
          </FormSection>

          <FormSection title="Precio" changed={changed("basePrice")}>
            <form.Field name="price">
              {(field) => {
                const invalid = field.state.meta.errors.length > 0;
                return (
                  <Field data-invalid={invalid}>
                    <FieldLabel htmlFor="price" className="sr-only">
                      Precio en soles
                    </FieldLabel>
                    <InputGroup className="bg-card h-12 max-w-60">
                      <InputGroupAddon>
                        <InputGroupText className="text-tag-foreground font-bold">
                          S/
                        </InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        id="price"
                        inputMode="decimal"
                        placeholder="0.00"
                        className="text-lg font-bold tabular-nums md:text-lg"
                        value={field.state.value}
                        onChange={(event) =>
                          field.handleChange(event.target.value)
                        }
                        onBlur={field.handleBlur}
                        aria-invalid={invalid}
                        aria-describedby={invalid ? "price-error" : undefined}
                      />
                    </InputGroup>
                    <FieldError
                      id="price-error"
                      errors={field.state.meta.errors.slice(0, 1)}
                    />
                    {changed("basePrice") && product && (
                      <PreviousValue>
                        {formatPrice(product.basePrice)}
                      </PreviousValue>
                    )}
                  </Field>
                );
              }}
            </form.Field>
          </FormSection>

          <FormSection
            title="Atributos"
            hint="Opcional. Talla, color, material… Agrega uno por cada valor."
            changed={changed("attributes")}
          >
            <form.Field name="attributes">
              {(field) => (
                <AttributesField
                  rows={field.state.value}
                  onChange={field.handleChange}
                  showMissing={attempted}
                />
              )}
            </form.Field>
          </FormSection>

          <FormSection title="Visibilidad" changed={changed("isActive")}>
            <form.Field name="isActive">
              {(field) => (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <label htmlFor="isActive" className="text-sm font-medium">
                      Mostrar en mi tienda
                    </label>
                    <p
                      id="isActive-hint"
                      className="text-muted-foreground text-xs"
                    >
                      {field.state.value
                        ? "Tus clientes pueden verlo y comprarlo."
                        : "Pausado: no se ve en tu tienda, pero no se elimina."}
                    </p>
                  </div>
                  <Switch
                    id="isActive"
                    aria-describedby="isActive-hint"
                    checked={field.state.value}
                    onCheckedChange={field.handleChange}
                  />
                </div>
              )}
            </form.Field>
          </FormSection>
        </fieldset>

        <div className="lg:sticky lg:top-9">
          <ProductPreview values={values} category={trail.at(-1)?.name} />
        </div>
      </div>

      {hasBar && (
        <div
          data-slot="save-bar"
          className={cn(
            "bg-card border-primary/40 sticky bottom-4 z-20 mt-5 flex items-center gap-2 rounded-xl border p-2.5 pl-4",
            product &&
              "animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none",
          )}
        >
          <div className="min-w-0 flex-1 text-sm" aria-live="polite">
            {attempted && !canSubmit ? (
              <p className="text-destructive font-semibold">
                Revisa los campos marcados
              </p>
            ) : uploading ? (
              <UploadProgress label="Subiendo fotos…" value={progress} />
            ) : createdId && !saving ? (
              <>
                <p className="font-semibold">Faltan las fotos</p>
                <p className="text-muted-foreground text-xs">
                  El producto ya se creó. Reintenta para completarlo.
                </p>
              </>
            ) : (
              product && (
                <>
                  <p className="font-semibold">
                    {plural(changes.length, "cambio", "cambios")} sin guardar
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    En {describeChanges(changes)}
                  </p>
                </>
              )
            )}
          </div>
          {uploading ? (
            <Button type="button" variant="ghost" size="lg" onClick={cancel}>
              Cancelar subida
            </Button>
          ) : product ? (
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={saving}
              onClick={() => form.reset()}
            >
              Deshacer
            </Button>
          ) : (
            <Button asChild variant="ghost" size="lg">
              <Link href={createdId ? `/products/${createdId}` : "/products"}>
                {createdId ? "Seguir sin fotos" : "Cancelar"}
              </Link>
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            className="px-3.5 font-bold"
            disabled={saving}
          >
            {product
              ? saving
                ? "Guardando…"
                : "Guardar"
              : saving
                ? "Creando…"
                : createdId
                  ? "Reintentar"
                  : "Crear producto"}
          </Button>
        </div>
      )}

      <ConfirmDialog
        open={guard.leaving}
        title="¿Salir sin guardar?"
        cancelLabel="Seguir editando"
        confirmLabel="Descartar"
        description={
          product
            ? `Se perderán los cambios en ${describeChanges(changes)}.`
            : createdId
              ? "El producto ya se creó, pero sus fotos no se guardarán."
              : "Este producto todavía no se ha creado y perderás lo que escribiste."
        }
        onCancel={guard.cancelLeave}
        onConfirm={guard.confirmLeave}
      />
    </form>
  );
}
