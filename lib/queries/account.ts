import { useMutation } from "@tanstack/react-query";

import { createStore, updateProfile } from "@/lib/api/account";
import { useSessionStore } from "@/lib/stores/session-store";

export function useUpdateProfile() {
  const onSuccess = useSessionStore((state) => state.setUser);
  return useMutation({ mutationFn: updateProfile, onSuccess });
}

export function useCreateStore() {
  const onSuccess = useSessionStore((state) => state.setSession);
  return useMutation({ mutationFn: createStore, onSuccess });
}
