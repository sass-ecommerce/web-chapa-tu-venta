import { useMutation } from "@tanstack/react-query";

import {
  createStore,
  updateProfile,
  updateStoreLogo,
  uploadStoreLogo,
} from "@/lib/api/account";
import { useSessionStore } from "@/lib/stores/session-store";

export function useUpdateProfile() {
  const onSuccess = useSessionStore((state) => state.setSession);
  return useMutation({ mutationFn: updateProfile, onSuccess });
}

export function useCreateStore() {
  const onSuccess = useSessionStore((state) => state.setSession);
  return useMutation({ mutationFn: createStore, onSuccess });
}

/** Una foto cambia el logo; null lo quita. */
export function useUpdateStoreLogo() {
  const onSuccess = useSessionStore((state) => state.setSession);
  return useMutation({
    mutationFn: async (file: File | null) =>
      updateStoreLogo(file && (await uploadStoreLogo(file))),
    onSuccess,
  });
}
