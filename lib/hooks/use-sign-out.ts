import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { signOut } from "@/lib/api/auth";
import { useSessionStore } from "@/lib/stores/session-store";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setSession = useSessionStore((state) => state.setSession);

  return async () => {
    await signOut();
    queryClient.clear();
    setSession(null);
    router.replace("/sign-in");
  };
}
