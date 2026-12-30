import { useMutation } from "@tanstack/react-query";

import { createStore, updateProfile, updateStoreLogo } from "@/lib/api/account";
import { usePhotoUploads } from "@/lib/hooks/use-photo-uploads";
import { useSessionStore } from "@/lib/stores/session-store";

export function useUpdateProfile() {
  const onSuccess = useSessionStore((state) => state.setUser);
  return useMutation({ mutationFn: updateProfile, onSuccess });
}

export function useCreateStore() {
  const onSuccess = useSessionStore((state) => state.setSession);
  return useMutation({ mutationFn: createStore, onSuccess });
}

/** Un archivo cambia el logo; `null` lo quita. */
export function useUpdateStoreLogo() {
  const { upload } = usePhotoUploads();
  const id = useSessionStore((state) => state.session?.tenant?.id ?? "");
  const onSuccess = useSessionStore((state) => state.setTenant);
  return useMutation({
    mutationFn: async (file: File | null) =>
      updateStoreLogo(
        file && (await upload([file], { folder: "stores", id }))[0],
      ),
    onSuccess,
  });
}
