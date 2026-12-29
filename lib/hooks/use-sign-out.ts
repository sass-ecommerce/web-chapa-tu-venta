import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { useSessionStore } from "@/lib/stores/session-store";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useSessionStore((state) => state.clearSession);

  return () => {
    clearSession();
    queryClient.clear();
    router.replace("/sign-in");
  };
}
