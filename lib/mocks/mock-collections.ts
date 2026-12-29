import { mockProducts } from "@/lib/mocks/mock-products";

/** Como se guarda: los productos con la fecha en que se agregaron. */
export interface MockCollection {
  id: string;
  name: string;
  coverImageKey: string | null;
  coverImageUrl: string | null;
  products: { productId: string; addedAt: string }[];
  createdAt: string;
  updatedAt: string | null;
}

const collection = (
  id: string,
  name: string,
  createdAt: string,
  numbers: number[],
  coverImageUrl: string | null = null,
): MockCollection => ({
  id,
  name,
  coverImageKey: coverImageUrl && `mock/${id}`,
  coverImageUrl,
  products: numbers.map((number) => ({
    productId: `prod-${String(number).padStart(2, "0")}`,
    addedAt: createdAt,
  })),
  createdAt,
  updatedAt: null,
});

// Una por cada tipo de portada: collage, foto propia, inicial y vacía.
export const mockCollections: MockCollection[] = [
  collection(
    "col-navidad",
    "Navidad 2026",
    "2026-12-20T15:00:00.000Z",
    [4, 5, 6, 7, 8, 9, 16, 18, 19, 22, 14, 11],
  ),
  collection(
    "col-carteras",
    "Carteras para regalar",
    "2026-12-12T15:00:00.000Z",
    [1, 2, 3, 12, 17],
    mockProducts[2].images[0].url,
  ),
  collection("col-viaje", "Para viajar", "2026-12-05T15:00:00.000Z", [10, 21]),
  collection("col-verano", "Verano", "2026-12-01T15:00:00.000Z", []),
];
