import { mockCategories } from "@/lib/mocks/mock-categories";
import type { Product, ProductAttribute } from "@/lib/types/product";

const CDN =
  "https://d3lidyzkmz1nzy.cloudfront.net/4957d419-a90a-4748-807b-0658c00633f1/products";

const PHOTO = {
  totten: `${CDN}/03d16639-693f-4f3e-bc33-e43a0f2e5ab8/1e8357ce-cf43-49ff-aeca-e472345e97af.jpg`,
  amelia: `${CDN}/17d4df61-f74e-4148-8696-b4db1ac95a42/7e963bcc-20dc-48d9-9454-1c393ace2f51.jpg`,
  georgina: `${CDN}/5723f493-649b-4840-8472-67cf8c8872e8/dc2608ba-22d7-480f-8d94-f362c808b474.jpg`,
  patilarga: `${CDN}/1c195a5a-30f8-4ce3-8b26-b2b9dfa408e4/d80e8a7c-e72d-4b4a-94a0-396a4da7a40e.heif`,
  ositos: `${CDN}/2045b49e-35ae-4d36-b961-36687c98f7f2/56be39c4-4145-42d7-94b2-618e6149da96.heif`,
  papanoel: `${CDN}/3162e6de-8d15-4f59-b7cd-a1923d3fa8bb/de6dcdaf-34d0-4385-9b24-f9b255f8b116.heif`,
  duendes: `${CDN}/7bbb6c63-b24a-44fa-90bb-4a694965c54c/1df6b7a6-5331-4262-aab6-3aceaa338f1e.heif`,
  mediana: `${CDN}/7d75129b-6bac-4f01-a6e0-4b2c8d47abd3/de71c123-3e67-44aa-a513-9d7eac9f588a.heif`,
  renos: `${CDN}/9c19dbb8-13fc-43d3-a9b5-3047b37c7097/7b54394b-378b-487c-a4c9-a3939382b428.heif`,
} as const;

type Seed = [
  name: string,
  basePrice: number,
  categoryId: string | null,
  photo: keyof typeof PHOTO | null,
  description?: string,
  isActive?: boolean,
];

// Incluye los casos difíciles: nombre larguísimo, sin foto, sin categoría,
// sin descripción, pausados y un precio de seis cifras.
const seeds: Seed[] = [
  [
    "Cartera Totten",
    70,
    "cat-carteras",
    "totten",
    "Cuerina con cierre dorado y bolsillo interior.",
  ],
  [
    "Cartera Amelia",
    60,
    "cat-bandoleras",
    "amelia",
    "Correa regulable, para usar cruzada.",
  ],
  [
    "Cartera Georgina",
    65,
    "cat-carteras",
    "georgina",
    "Tamaño mediano. Entra una tablet de 10 pulgadas.",
  ],
  [
    "Patilarga navideño",
    15,
    "cat-navidad",
    "patilarga",
    "Adorno de 40 cm para puerta o repisa.",
  ],
  [
    "Pareja de patilarga ositos",
    70,
    "cat-navidad",
    "ositos",
    "Se vende en pareja.",
  ],
  ["Figura de Papá Noel", 30, "cat-navidad", "papanoel", undefined, false],
  [
    "Patilarga duendes",
    65,
    "cat-navidad",
    "duendes",
    "Juego de dos duendes con gorro de fieltro.",
  ],
  ["Patilarga mediana", 30, "cat-navidad", "mediana"],
  [
    "Renos con luces",
    40,
    "cat-luces",
    "renos",
    "Funciona con tres pilas AA, no incluidas.",
  ],
  [
    "Mochila antirrobo impermeable con puerto USB, compartimento para laptop de 15.6 pulgadas y correa para maleta",
    189.9,
    "cat-mochilas",
    null,
    "Disponible en negro y gris.",
  ],
  [
    "Caja de regalo",
    12.5,
    "cat-regalos",
    null,
    "Cartón rígido con lazo.",
    false,
  ],
  [
    "Cartera Totten camel",
    70,
    "cat-carteras",
    "totten",
    "La Totten en color camel.",
  ],
  [
    "Cartera Amelia mini",
    45,
    "cat-bandoleras",
    "amelia",
    "Versión pequeña: celular, llaves y monedero.",
  ],
  [
    "Set corporativo navideño de 500 canastas",
    125000,
    "cat-regalos",
    "duendes",
    "Pedido para empresas. Entrega en 20 días.",
    false,
  ],
  ["Llavero de fieltro", 5, null, null],
  ["Renos con luces, grande", 85, "cat-luces", "renos", "60 cm de alto."],
  ["Cartera Georgina negra", 65, "cat-carteras", "georgina"],
  [
    "Patilarga ositos, unidad",
    38,
    "cat-navidad",
    "ositos",
    "Una unidad, modelo a elegir.",
  ],
  [
    "Papá Noel de pie",
    55,
    "cat-navidad",
    "papanoel",
    "Figura de 50 cm con base.",
  ],
  ["Tarjeta de regalo", 50, "cat-regalos", null, "Se envía por WhatsApp."],
  ["Mochila escolar", 95, "cat-mochilas", null, undefined, false],
  [
    "Cartera de fiesta",
    80,
    "cat-bandoleras",
    "amelia",
    "Con cadena desmontable.",
  ],
  ["Corona de puerta", 48, "cat-navidad", "mediana", "35 cm de diámetro."],
];

/** Fichas con más de una foto y con atributos. */
const EXTRAS: Record<
  string,
  { photos?: (keyof typeof PHOTO)[]; attributes?: ProductAttribute[] }
> = {
  "prod-01": {
    photos: ["amelia", "georgina"],
    attributes: [
      { attributeKey: "color", attributeLabel: "Color", value: "Negro" },
      { attributeKey: "color", attributeLabel: "Color", value: "Beige" },
      { attributeKey: "material", attributeLabel: "Material", value: "Cuero" },
      { attributeKey: "weight", attributeLabel: "Peso", value: "650" },
    ],
  },
  "prod-04": {
    attributes: [
      { attributeKey: "color", attributeLabel: "Color", value: "Rojo" },
    ],
  },
};

const NEWEST = Date.UTC(2026, 11, 28, 20);
const HOURS_BETWEEN = 31 * 60 * 60 * 1000;

export const mockProducts: Product[] = seeds.map(
  ([name, basePrice, categoryId, photo, description, isActive = true], i) => {
    const id = `prod-${String(i + 1).padStart(2, "0")}`;
    const category = mockCategories.find((c) => c.id === categoryId);
    const date = new Date(NEWEST - i * HOURS_BETWEEN).toISOString();
    return {
      id,
      tenantId: "4957d419-0000-4000-8000-000000000001",
      categoryId,
      name,
      description,
      basePrice,
      isActive,
      category: category
        ? {
            id: category.id,
            parentId: category.parentId,
            name: category.name,
            slug: category.slug,
          }
        : null,
      images: (photo ? [photo, ...(EXTRAS[id]?.photos ?? [])] : []).map(
        (key, sortOrder) => ({
          id: `${id}-img-${sortOrder + 1}`,
          s3Key: `mock/${id}-${sortOrder + 1}.jpg`,
          url: PHOTO[key],
          isPrimary: sortOrder === 0,
          sortOrder,
        }),
      ),
      attributes: EXTRAS[id]?.attributes ?? [],
      createdAt: date,
      updatedAt: date,
    };
  },
);
