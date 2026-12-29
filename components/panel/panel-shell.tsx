"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu } from "lucide-react";

import { PanelNav } from "@/components/panel/panel-nav";
import { Logo } from "@/components/shared/logo";
import { SessionError } from "@/components/shared/session-error";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useSessionStore } from "@/lib/stores/session-store";

export function PanelShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { status, session } = useSessionStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "ready" && !session?.tenant) {
      router.replace(session ? "/register-store" : "/sign-in");
    }
  }, [status, session, router]);

  if (status === "error") {
    return (
      <main className="mx-auto grid min-h-svh max-w-lg content-center px-4">
        <SessionError />
      </main>
    );
  }

  if (!session?.tenant) {
    return (
      <div className="grid min-h-svh place-items-center" role="status">
        <Logo className="animate-pulse" />
        <span className="sr-only">Cargando tu tienda</span>
      </div>
    );
  }

  const nav = { user: session.user, tenant: session.tenant };

  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[15.5rem_1fr]">
      <a
        href="#contenido"
        className="bg-primary text-primary-foreground sr-only z-50 rounded-lg text-sm font-bold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
      >
        Saltar al contenido
      </a>
      <aside className="sticky top-0 hidden h-svh border-r lg:block">
        <PanelNav {...nav} />
      </aside>

      <header className="bg-background/90 sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-3 backdrop-blur lg:hidden">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon-lg" aria-label="Abrir menú">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-background w-72 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Menú</SheetTitle>
              <SheetDescription>Secciones del panel</SheetDescription>
            </SheetHeader>
            <PanelNav {...nav} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
        <Logo />
      </header>

      <main
        id="contenido"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl min-w-0 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-9"
      >
        {children}
      </main>
    </div>
  );
}
