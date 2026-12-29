"use client";

import { CircleAlert } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export default function ErrorPage() {
  return (
    <main className="mx-auto grid min-h-svh max-w-lg content-center px-4">
      <EmptyState
        page
        icon={CircleAlert}
        title="Algo salió mal"
        description="No es culpa tuya. Recarga la página para continuar."
      >
        <Button onClick={() => window.location.reload()}>Recargar</Button>
      </EmptyState>
    </main>
  );
}
