"use client";

import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Ellipsis,
  Package,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { CategoryNameForm } from "@/components/categories/category-name-form";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCreateCategory, useRenameCategory } from "@/lib/queries/categories";
import { useCategoriesStore } from "@/lib/stores/categories-store";
import { useProductsStore } from "@/lib/stores/products-store";
import type { Category } from "@/lib/types/category";
import { availableSlug } from "@/lib/utils/category-tree";
import { cn } from "@/lib/utils/utils";

/**
 * Un nivel del árbol y, dentro, los siguientes. `all` son todas las categorías
 * y `visible` las que quedan después de buscar.
 */
export function CategoryTree({
  all,
  visible,
  parent = null,
}: {
  all: Category[];
  visible: Category[];
  parent?: Category | null;
}) {
  const parentId = parent?.id ?? null;
  const creating = useCategoriesStore(
    ({ draft }) => draft?.kind === "create" && draft.parentId === parentId,
  );
  const level = visible.filter((category) => category.parentId === parentId);

  return (
    <ul
      data-slot="category-tree"
      className={cn(
        parent
          ? "border-border ml-4.5 border-l pl-3 sm:pl-4"
          : "bg-card divide-y rounded-xl border px-2 sm:px-3",
      )}
    >
      {level.map((category) => (
        <CategoryNode
          key={category.id}
          category={category}
          all={all}
          visible={visible}
        />
      ))}
      {creating && (
        <li className="flex pl-1.5">
          <NewCategoryRow all={all} parent={parent} />
        </li>
      )}
    </ul>
  );
}

const namesIn = (all: Category[], parentId: string | null, exceptId?: string) =>
  all
    .filter((other) => other.parentId === parentId && other.id !== exceptId)
    .map(({ name }) => name);

function NewCategoryRow({
  all,
  parent,
}: {
  all: Category[];
  parent: Category | null;
}) {
  const clearDraft = useCategoriesStore((state) => state.clearDraft);
  const createMutation = useCreateCategory();
  const parentId = parent?.id ?? null;

  return (
    <CategoryNameForm
      label={
        parent ? `Nueva subcategoría de ${parent.name}` : "Nueva categoría"
      }
      takenNames={namesIn(all, parentId)}
      pending={createMutation.isPending}
      onCancel={clearDraft}
      onSave={(name, done) =>
        createMutation.mutate(
          { name, parentId, slug: availableSlug(name, parentId, all) },
          {
            onSuccess: () => {
              toast.success(`“${name}” agregada`);
              done();
            },
            onError: ({ message }) => toast.error(message),
          },
        )
      }
    />
  );
}

function CategoryNode({
  category,
  all,
  visible,
}: {
  category: Category;
  all: Category[];
  visible: Category[];
}) {
  const router = useRouter();
  const {
    search,
    draft,
    collapsedIds,
    toggleCollapsed,
    startCreate,
    startRename,
    clearDraft,
    setDeletingId,
  } = useCategoriesStore();
  const renameMutation = useRenameCategory();

  const renaming = draft?.kind === "rename" && draft.id === category.id;
  const creatingInside =
    draft?.kind === "create" && draft.parentId === category.id;
  const hasChildren = visible.some(({ parentId }) => parentId === category.id);
  // Al buscar se abre todo, para no esconder un resultado.
  const open = search !== "" || !collapsedIds.includes(category.id);

  const showProducts = () => {
    const products = useProductsStore.getState();
    products.clearFilters();
    products.setCategoryId(category.id);
    router.push("/products");
  };

  const rename = (name: string) => {
    if (name === category.name) return clearDraft();
    renameMutation.mutate(
      { id: category.id, name },
      {
        onSuccess: () => {
          toast.success("Nombre actualizado");
          clearDraft();
        },
        onError: () => toast.error("No se pudo guardar. Inténtalo de nuevo."),
      },
    );
  };

  return (
    <li data-slot="category-node">
      <div className="group/row flex min-h-12 items-center gap-1">
        {hasChildren ? (
          <Button
            variant="ghost"
            size="icon"
            aria-expanded={open}
            aria-label={`Subcategorías de ${category.name}`}
            disabled={search !== ""}
            onClick={() => toggleCollapsed(category.id)}
          >
            <ChevronRight
              className={cn(
                "transition-transform motion-reduce:transition-none",
                open && "rotate-90",
              )}
            />
          </Button>
        ) : (
          <span aria-hidden className="grid size-8 shrink-0 place-items-center">
            <span className="bg-input size-1.5 rounded-full" />
          </span>
        )}

        {renaming ? (
          <CategoryNameForm
            label={`Nombre de ${category.name}`}
            initialName={category.name}
            takenNames={namesIn(all, category.parentId, category.id)}
            pending={renameMutation.isPending}
            onCancel={clearDraft}
            onSave={rename}
          />
        ) : (
          <>
            <p className="flex min-w-0 flex-1 items-baseline gap-2">
              <span
                title={category.name}
                className={cn(
                  "truncate text-sm",
                  category.parentId ? "font-medium" : "font-bold",
                )}
              >
                {category.name}
              </span>
              {category.childrenCount > 0 && (
                <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                  {category.childrenCount}
                  <span className="sr-only"> subcategorías</span>
                </span>
              )}
            </p>
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Agregar subcategoría en ${category.name}`}
              onClick={() => startCreate(category.id)}
              className="text-muted-foreground hidden transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100 sm:inline-flex [@media(hover:hover)]:opacity-0"
            >
              <Plus /> Subcategoría
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Acciones de ${category.name}`}
                >
                  <Ellipsis />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52"
                onCloseAutoFocus={(event) => {
                  // El foco pasa al campo que se acaba de abrir.
                  if (useCategoriesStore.getState().draft) {
                    event.preventDefault();
                  }
                }}
              >
                <DropdownMenuItem onSelect={() => startCreate(category.id)}>
                  <Plus /> Agregar subcategoría
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => startRename(category.id)}>
                  <Pencil /> Cambiar nombre
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={showProducts}>
                  <Package /> Ver sus productos
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDeletingId(category.id)}
                >
                  <Trash2 /> Eliminar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
      {open && (hasChildren || creatingInside) && (
        <CategoryTree all={all} visible={visible} parent={category} />
      )}
    </li>
  );
}
