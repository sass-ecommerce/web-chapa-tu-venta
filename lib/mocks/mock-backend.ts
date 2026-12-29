import { mockCategories } from "@/lib/mocks/mock-categories";
import {
  mockCollections,
  type MockCollection,
} from "@/lib/mocks/mock-collections";
import { mockProducts } from "@/lib/mocks/mock-products";
import { useSessionStore } from "@/lib/stores/session-store";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";

const LATENCY_MS = 450;

/** Los datos de prueba son de esta tienda; las demás empiezan vacías. */
const DEMO_TENANT_ID = "4957d419-0000-4000-8000-000000000001";

export interface MockDb {
  products: Product[];
  categories: Category[];
  collections: MockCollection[];
  /** Fotos subidas: s3Key → dirección temporal del navegador. */
  uploads: Record<string, string>;
}

/**
 * Backend en memoria mientras no se conecta la API: los cambios se ven en
 * pantalla y se pierden al recargar.
 */
const demoStore: MockDb = {
  products: [...mockProducts],
  categories: [...mockCategories],
  collections: [...mockCollections],
  uploads: {},
};
const createEmptyStore = (): MockDb => ({
  products: [],
  categories: [],
  collections: [],
  uploads: {},
});
/** Los datos de cada tienda, por id. */
const stores: Record<string, MockDb> = { [DEMO_TENANT_ID]: demoStore };

export async function mockRequest<T>(resolve: (db: MockDb) => T): Promise<T> {
  await new Promise((done) => setTimeout(done, LATENCY_MS));
  const { session } = useSessionStore.getState();
  return resolve((stores[session?.tenant?.id ?? ""] ??= createEmptyStore()));
}
