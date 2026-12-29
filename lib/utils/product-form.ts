import type {
  Product,
  ProductAttribute,
  ProductInput,
  ProductPatch,
} from "@/lib/types/product";

/** Una foto del formulario: guardada (sin `file`) o recién elegida. */
export interface ProductFormPhoto {
  key: string;
  url: string | null;
  file?: File;
}

export interface AttributeRow {
  key: string;
  attributeKey: string;
  attributeLabel: string;
  value: string;
}

export interface ProductFormValues {
  name: string;
  categoryId: string;
  description: string;
  price: string;
  photos: ProductFormPhoto[];
  attributes: AttributeRow[];
  isActive: boolean;
}

export type ProductChange = keyof ProductInput | "images";

const CHANGE_LABELS: Record<ProductChange, string> = {
  name: "el nombre",
  categoryId: "la categoría",
  description: "la descripción",
  images: "las fotos",
  basePrice: "el precio",
  attributes: "los atributos",
  isActive: "la visibilidad",
};

const list = new Intl.ListFormat("es", { type: "conjunction" });

export const describeChanges = (changes: ProductChange[]) =>
  list.format(changes.map((change) => CHANGE_LABELS[change]));

/**
 * Acepta "45.90", "45,90", "1,234.50" y "S/ 45". Devuelve NaN si no es un
 * precio con hasta dos decimales, para no guardar un monto distinto al escrito.
 */
export function parsePrice(text: string): number {
  const clean = text.replace(/^\s*S\/\s*/i, "").trim();
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(clean)) {
    return Number(clean.replaceAll(",", ""));
  }
  return /^\d+([.,]\d{1,2})?$/.test(clean)
    ? Number(clean.replace(",", "."))
    : NaN;
}

export const isIncomplete = (row: AttributeRow) =>
  row.attributeKey !== "" && row.value.trim() === "";

export const isDuplicate = (row: AttributeRow, rows: AttributeRow[]) =>
  row.attributeKey !== "" &&
  row.value.trim() !== "" &&
  rows.some(
    (other) =>
      other.key !== row.key &&
      other.attributeKey === row.attributeKey &&
      other.value.trim().toLowerCase() === row.value.trim().toLowerCase(),
  );

const toAttributes = (rows: AttributeRow[]): ProductAttribute[] =>
  rows
    .filter((row) => row.attributeKey && row.value.trim())
    .map(({ attributeKey, attributeLabel, value }) => ({
      attributeKey,
      attributeLabel,
      value: value.trim(),
    }));

export function toFormValues(product?: Product): ProductFormValues {
  return {
    name: product?.name ?? "",
    categoryId: product?.categoryId ?? "",
    description: product?.description ?? "",
    price: product ? product.basePrice.toFixed(2) : "",
    photos: sortedImages(product).map(({ id, url }) => ({ key: id, url })),
    attributes: (product?.attributes ?? []).map((attribute, index) => ({
      ...attribute,
      key: `saved-${index}`,
    })),
    isActive: product?.isActive ?? true,
  };
}

/** La portada primero y el resto en su orden. */
export const sortedImages = (product?: Product) =>
  [...(product?.images ?? [])].sort(
    (a, b) =>
      Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder,
  );

export const toProductInput = (values: ProductFormValues): ProductInput => ({
  name: values.name.trim(),
  categoryId: values.categoryId,
  description: values.description.trim() || null,
  basePrice: parsePrice(values.price),
  attributes: toAttributes(values.attributes),
  isActive: values.isActive,
});

export function findChanges(
  values: ProductFormValues,
  initial: ProductFormValues,
): ProductChange[] {
  const comparable = (form: ProductFormValues) => ({
    ...toProductInput(form),
    // Un precio a medio escribir también cuenta como cambio.
    basePrice: Number.isNaN(parsePrice(form.price))
      ? form.price.trim()
      : parsePrice(form.price),
    images: form.photos.map(({ key }) => key),
  });
  const before = comparable(initial);
  const after = comparable(values);
  return (Object.keys(CHANGE_LABELS) as ProductChange[]).filter(
    (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]),
  );
}

/** Solo lo que cambió, para que el PATCH no toque lo demás. */
export function toProductPatch(
  values: ProductFormValues,
  changes: ProductChange[],
): Omit<ProductPatch, "images"> {
  const input = toProductInput(values);
  return Object.fromEntries(
    Object.entries(input).filter(([key]) =>
      changes.includes(key as ProductChange),
    ),
  );
}
