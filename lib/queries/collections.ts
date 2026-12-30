import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  addCollectionProducts,
  createCollection,
  deleteCollections,
  getCollection,
  getCollectionProducts,
  getCollections,
  removeCollectionProducts,
  updateCollection,
} from "@/lib/api/collections";
import { PRODUCTS_PAGE_SIZE } from "@/lib/config/constants";
import { usePhotoUploads } from "@/lib/hooks/use-photo-uploads";
import { refresh } from "@/lib/queries/refresh";
import type { CollectionPatch } from "@/lib/types/collection";

export const collectionKeys = {
  all: ["collections"] as const,
  list: ["collections", "list"] as const,
  detail: (id: string) => ["collections", "detail", id] as const,
  products: (id: string, page: number | "ids") =>
    ["collections", "detail", id, "products", page] as const,
};

export const useCollections = () =>
  useQuery({ queryKey: collectionKeys.list, queryFn: getCollections });

export const useCollection = (id: string) =>
  useQuery({
    queryKey: collectionKeys.detail(id),
    queryFn: () => getCollection(id),
  });

export const useCollectionProducts = (id: string, page: number) =>
  useQuery({
    queryKey: collectionKeys.products(id, page),
    queryFn: () =>
      getCollectionProducts(id, { page, limit: PRODUCTS_PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

/** Los ids de todos, para no ofrecer agregar los que ya están. */
export const useCollectionProductIds = (id: string) =>
  useQuery({
    queryKey: collectionKeys.products(id, "ids"),
    queryFn: async () => {
      const { products } = await getCollectionProducts(id, {
        page: 1,
        limit: 1000,
      });
      return products.map((product) => product.id);
    },
  });

/** Lo que se eligió en el formulario: otra foto, quitarla o no tocarla. */
export type CoverChange = File | null | undefined;

function useSaveCollection() {
  const { upload, ...uploads } = usePhotoUploads();
  const save = async (
    id: string,
    patch: CollectionPatch,
    cover: CoverChange,
  ) => {
    const coverImageKey = cover
      ? (await upload([cover], { folder: "collections", id }))[0]
      : cover;
    await updateCollection(id, { ...patch, coverImageKey });
  };
  return { ...uploads, save };
}

function useRefreshCollections() {
  const queryClient = useQueryClient();
  return () => refresh(queryClient, collectionKeys.all);
}

export function useCreateCollection() {
  const onSuccess = useRefreshCollections();
  const { save, ...uploads } = useSaveCollection();
  const mutation = useMutation({
    mutationFn: async ({
      name,
      cover,
    }: {
      name: string;
      cover: CoverChange;
    }) => {
      const { id } = await createCollection(name);
      // Ya existe: si falla la portada no se trata como error, porque
      // reintentar la crearía dos veces.
      try {
        if (cover) await save(id, {}, cover);
        return { id, coverFailed: false };
      } catch {
        return { id, coverFailed: true };
      }
    },
    onSuccess,
  });
  return { ...mutation, ...uploads };
}

export function useUpdateCollection() {
  const onSuccess = useRefreshCollections();
  const { save, ...uploads } = useSaveCollection();
  const mutation = useMutation({
    mutationFn: ({
      id,
      name,
      cover,
    }: {
      id: string;
      name: string;
      cover: CoverChange;
    }) => save(id, { name }, cover),
    onSuccess,
  });
  return { ...mutation, ...uploads };
}

export function useDeleteCollections() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCollections,
    onSuccess: (_, ids) => {
      // Se olvida el detalle en vez de recargarlo: ya no existe.
      ids.forEach((id) =>
        queryClient.removeQueries({ queryKey: collectionKeys.detail(id) }),
      );
      return refresh(queryClient, collectionKeys.list);
    },
  });
}

export function useAddCollectionProducts(id: string) {
  const onSuccess = useRefreshCollections();
  return useMutation({
    mutationFn: (productIds: string[]) => addCollectionProducts(id, productIds),
    onSuccess,
  });
}

export function useRemoveCollectionProducts(id: string) {
  const onSuccess = useRefreshCollections();
  return useMutation({
    mutationFn: (productIds: string[]) =>
      removeCollectionProducts(id, productIds),
    onSuccess,
  });
}
