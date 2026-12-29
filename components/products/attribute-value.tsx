import type { ProductAttribute } from "@/lib/types/product";

/** Los mismos colores que muestra la app. */
const SWATCHES: Record<string, string> = {
  negro: "#171717",
  blanco: "#FAFAFA",
  rojo: "#DC2626",
  azul: "#2563EB",
  verde: "#16A34A",
  gris: "#6B7280",
  beige: "#D6C7A1",
  marrón: "#78350F",
  amarillo: "#EAB308",
  rosado: "#EC4899",
  morado: "#7C3AED",
  naranja: "#D9711A",
};

export function AttributeValue({
  attribute: { attributeKey, value },
}: {
  attribute: ProductAttribute;
}) {
  const swatch =
    attributeKey === "color" ? SWATCHES[value.trim().toLowerCase()] : undefined;
  const grams = attributeKey === "weight" && /^\d+(\.\d+)?$/.test(value.trim());

  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      {swatch && (
        <span
          aria-hidden
          className="border-input size-4 rounded-full border"
          style={{ backgroundColor: swatch }}
        />
      )}
      {grams ? `${value} g` : value}
    </span>
  );
}
