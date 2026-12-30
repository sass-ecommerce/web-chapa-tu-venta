export const STORE_WEB_DOMAIN =
  process.env.NEXT_PUBLIC_STORE_WEB_DOMAIN || "dev.chapatuventa.shop";

export const PRODUCTS_PAGE_SIZE = 10;

export const MAX_PRODUCT_PHOTOS = 6;

/** Los formatos que todo navegador puede abrir. */
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Antes de reducirla: lo que se sube pesa mucho menos. */
export const MAX_PHOTO_MB = 25;

export const ATTRIBUTE_TYPES = [
  { key: "shoe_size", label: "Talla de zapatilla" },
  { key: "clothing_size", label: "Talla de ropa" },
  { key: "color", label: "Color" },
  { key: "material", label: "Material" },
  { key: "gender", label: "Género" },
  { key: "weight", label: "Peso" },
];

/** Un punto de partida: siempre se puede escribir otro valor. */
export const ATTRIBUTE_SUGGESTIONS: Record<string, string[]> = {
  shoe_size: ["35", "36", "37", "38", "39", "40", "41", "42", "43", "44"],
  clothing_size: ["XS", "S", "M", "L", "XL", "XXL"],
  color: ["Negro", "Blanco", "Rojo", "Azul", "Verde", "Gris", "Beige"],
  material: ["Algodón", "Cuero", "Poliéster", "Lana", "Denim"],
  gender: ["Hombre", "Mujer", "Unisex"],
};
