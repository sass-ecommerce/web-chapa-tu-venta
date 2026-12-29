import type { QueryClient, QueryKey } from "@tanstack/react-query";

/**
 * Recarga lo que está en pantalla y olvida lo demás, para que al volver a una
 * lista no aparezca por un instante lo que se acaba de cambiar o eliminar.
 */
export function refresh(queryClient: QueryClient, ...keys: QueryKey[]) {
  return Promise.all(
    keys.map((queryKey) => {
      queryClient.removeQueries({ queryKey, type: "inactive" });
      return queryClient.invalidateQueries({ queryKey });
    }),
  );
}
