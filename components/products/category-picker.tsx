"use client";

import Link from "next/link";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { useCategories } from "@/lib/queries/categories";
import type { Category } from "@/lib/types/category";
import {
  categoriesInTreeOrder,
  categoryTrail,
  trailLabel,
} from "@/lib/utils/category-tree";

/** Busca por el nombre de la categoría o el de cualquiera de sus padres. */
export function CategoryPicker({
  id,
  value,
  onChange,
  onBlur,
  disabled,
  invalid,
  describedBy,
}: {
  id: string;
  value: string;
  onChange: (categoryId: string) => void;
  onBlur: () => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}) {
  const { data, isPending, isError, refetch } = useCategories();
  const categories = data ?? [];
  const pathOf = (category: Category) =>
    trailLabel(categoryTrail(categories, category.id));

  if (isError) {
    return (
      <p className="text-destructive text-sm">
        No pudimos cargar tus categorías.{" "}
        <button
          type="button"
          onClick={() => refetch()}
          className="font-semibold underline underline-offset-2"
        >
          Reintentar
        </button>
      </p>
    );
  }

  if (data?.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Todavía no tienes categorías.{" "}
        <Link
          href="/categories"
          className="text-tag-foreground font-semibold underline underline-offset-2"
        >
          Crear la primera
        </Link>
      </p>
    );
  }

  return (
    <Combobox
      items={categoriesInTreeOrder(categories)}
      value={categories.find((category) => category.id === value) ?? null}
      onValueChange={(category: Category | null) =>
        onChange(category?.id ?? "")
      }
      itemToStringLabel={pathOf}
      isItemEqualToValue={(item: Category, selected: Category) =>
        item.id === selected.id
      }
      disabled={disabled || isPending}
    >
      <ComboboxInput
        id={id}
        className="bg-card h-10 w-full"
        placeholder={isPending ? "Cargando categorías…" : "Buscar categoría…"}
        disabled={disabled || isPending}
        onBlur={onBlur}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
      <ComboboxContent>
        <ComboboxEmpty>Ninguna categoría coincide</ComboboxEmpty>
        <ComboboxList>
          {(category: Category) => {
            const parents = categoryTrail(categories, category.id).slice(0, -1);
            return (
              <ComboboxItem key={category.id} value={category}>
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {category.name}
                  </span>
                  {parents.length > 0 && (
                    <span className="block truncate text-xs opacity-70">
                      en {trailLabel(parents)}
                    </span>
                  )}
                </span>
              </ComboboxItem>
            );
          }}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
