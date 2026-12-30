import { useState } from "react";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createProduct,
  deleteProducts,
  getProduct,
  getProductsPage,
  updateProduct,
} from "@/lib/api/products";
import { usePhotoUploads } from "@/lib/hooks/use-photo-uploads";
import { collectionKeys } from "@/lib/queries/collections";
import { refresh } from "@/lib/queries/refresh";
import type { ProductImageRef, ProductsQuery } from "@/lib/types/product";
import {
  toProductInput,
  toProductPatch,
  type ProductChange,
  type ProductFormPhoto,
  type ProductFormValues,
} from "@/lib/utils/product-form";

export const productKeys = {
  all: ["products"] as const,
  pages: ["products", "page"] as const,
  searches: ["products", "search"] as const,
  search: (name: string) => ["products", "search", name] as const,
  page: (query: ProductsQuery) => ["products", "page", query] as const,
  detail: (id: string) => ["products", "detail", id] as const,
};

export const useProductsPage = (query: ProductsQuery) =>
  useQuery({
    queryKey: productKeys.page(query),
    queryFn: () => getProductsPage(query),
    placeholderData: keepPreviousData,
  });

/** Para elegir productos: por nombre y cargando de a pocos. */
export const useProductSearch = (name: string) =>
  useInfiniteQuery({
    queryKey: productKeys.search(name),
    queryFn: ({ pageParam }) =>
      getProductsPage({ page: pageParam, limit: 20, name: name || undefined }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page < meta.totalPages ? meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });

export const useProduct = (id: string) =>
  useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
  });

/** Las colecciones muestran fotos, nombres y conteos de productos. */
export function useRefreshProducts() {
  const queryClient = useQueryClient();
  return () => refresh(queryClient, productKeys.all, collectionKeys.all);
}

/** Sube las fotos nuevas y arma la lista completa en el orden elegido. */
function useProductPhotos() {
  const { upload, ...uploads } = usePhotoUploads();
  const toImages = async (
    id: string,
    photos: ProductFormPhoto[],
  ): Promise<ProductImageRef[]> => {
    const files = photos.flatMap(({ file }) => file ?? []);
    const keys = await upload(files, { folder: "products", id });
    return photos.map(({ key, file }) =>
      file ? { s3Key: keys[files.indexOf(file)] } : { id: key },
    );
  };
  return { ...uploads, toImages };
}

/**
 * Las fotos necesitan que el producto exista. Si fallan, `createdId` recuerda
 * que ya se creó: al reintentar se completa ese, en vez de crear otro.
 */
export function useCreateProduct() {
  const onSettled = useRefreshProducts();
  const { toImages, ...uploads } = useProductPhotos();
  const [createdId, setCreatedId] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      const input = toProductInput(values);
      const id = createdId ?? (await createProduct(input)).id;
      if (values.photos.length > 0) setCreatedId(id);
      const images = await toImages(id, values.photos);
      if (createdId || images.length > 0) {
        await updateProduct(id, { ...(createdId && input), images });
      }
      return { id };
    },
    onSettled,
  });
  return { ...mutation, ...uploads, createdId };
}

export function useUpdateProduct(id: string) {
  const onSuccess = useRefreshProducts();
  const { toImages, ...uploads } = useProductPhotos();

  const mutation = useMutation({
    mutationFn: async ({
      values,
      changes,
    }: {
      values: ProductFormValues;
      changes: ProductChange[];
    }) => {
      const patch = toProductPatch(values, changes);
      const images = changes.includes("images")
        ? await toImages(id, values.photos)
        : undefined;
      await updateProduct(id, { ...patch, images });
    },
    onSuccess,
  });
  return { ...mutation, ...uploads };
}

export function useSetProductActive() {
  const onSuccess = useRefreshProducts();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      updateProduct(id, { isActive }),
    onSuccess,
  });
}

export function useDeleteProducts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProducts,
    onSettled: (_, error, ids) => {
      // Se olvida la ficha en vez de recargarla: ya no existe.
      if (!error) {
        ids.forEach((id) =>
          queryClient.removeQueries({ queryKey: productKeys.detail(id) }),
        );
      }
      return refresh(
        queryClient,
        productKeys.pages,
        productKeys.searches,
        collectionKeys.all,
      );
    },
  });
}
