/** Mismo formato que /admin/collections (lambda-collections-v1). */
export interface Collection {
  id: string;
  tenantId: string;
  name: string;
  coverImageKey: string | null;
  coverImageUrl: string | null;
  /** Hasta 4 fotos de sus productos, para armar la portada automática. */
  previewImageUrls: string[];
  productsCount: number;
  createdAt: string;
  updatedAt: string | null;
}

/** Lo que acepta PATCH /admin/collections/{id}. `null` quita la portada. */
export interface CollectionPatch {
  name?: string;
  coverImageKey?: string | null;
}
