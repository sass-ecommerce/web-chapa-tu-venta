import type { Metadata } from "next";
import Link from "next/link";
import { Unlink } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-svh max-w-lg content-center px-4">
      <EmptyState
        page
        icon={Unlink}
        title="Esta página no existe"
        description="Puede que el enlace esté incompleto o que haya cambiado."
      >
        <Button asChild>
          <Link href="/home">Ir al inicio</Link>
        </Button>
      </EmptyState>
    </main>
  );
}
