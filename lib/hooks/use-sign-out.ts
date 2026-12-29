import { useRouter } from "next/navigation";

import { signOut } from "@/lib/api/auth";
import { useSessionStore } from "@/lib/stores/session-store";

export function useSignOut() {
  const router = useRouter();
  const setSession = useSessionStore((state) => state.setSession);

  return async () => {
    await signOut();
    setSession(null);
    router.replace("/sign-in");
  };
}
