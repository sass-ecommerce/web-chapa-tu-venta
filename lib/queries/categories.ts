import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  deleteCategory,
  getCategories,
  renameCategory,
} from "@/lib/api/categories";
import { useRefreshProducts } from "@/lib/queries/products";
import { refresh } from "@/lib/queries/refresh";

export const categoryKeys = { all: ["categories"] as const };

export const useCategories = () =>
  useQuery({ queryKey: categoryKeys.all, queryFn: getCategories });

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCategory,
    onSuccess: () => refresh(queryClient, categoryKeys.all),
  });
}

/** Los productos muestran el nombre de su categoría: también se recargan. */
function useRefreshWithProducts() {
  const queryClient = useQueryClient();
  const refreshProducts = useRefreshProducts();
  return () =>
    Promise.all([refresh(queryClient, categoryKeys.all), refreshProducts()]);
}

export function useRenameCategory() {
  const onSuccess = useRefreshWithProducts();
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      renameCategory(id, name),
    onSuccess,
  });
}

export function useDeleteCategory() {
  const onSuccess = useRefreshWithProducts();
  return useMutation({ mutationFn: deleteCategory, onSuccess });
}
