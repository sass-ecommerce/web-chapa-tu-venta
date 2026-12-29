"use client";

import { LogOut } from "lucide-react";

import { FormSection } from "@/components/products/form-section";
import { ProfileForm } from "@/components/profile/profile-form";
import { StoreSection } from "@/components/profile/store-section";
import { ThemePicker } from "@/components/profile/theme-picker";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/lib/hooks/use-sign-out";
import { useSessionStore } from "@/lib/stores/session-store";

export function ProfileScreen() {
  const session = useSessionStore((state) => state.session);
  const signOut = useSignOut();

  if (!session?.tenant) return null;

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight">
        Perfil y tienda
      </h1>
      <div className="flex flex-col gap-4">
        <StoreSection tenant={session.tenant} />
        <FormSection title="Tus datos">
          <ProfileForm user={session.user} />
        </FormSection>
        <FormSection title="Tema">
          <ThemePicker />
        </FormSection>
        <Button
          variant="outline"
          size="lg"
          className="bg-card self-start"
          onClick={signOut}
        >
          <LogOut /> Cerrar sesión
        </Button>
      </div>
    </div>
  );
}
