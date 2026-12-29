import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Tenant } from "@/lib/types/session";
import { cn } from "@/lib/utils/utils";

/** Reemplaza a los productos recientes mientras la tienda está vacía. */
export function FirstSteps({ tenant }: { tenant: Tenant }) {
  const steps = [
    { title: "Registra tu tienda", detail: "Ya tiene su propia dirección." },
    {
      title: "Ponle tu logo",
      detail: "Tus clientes te reconocen al abrir el enlace.",
      done: tenant.logoUrl !== null,
      action: "Subir logo",
      href: "/profile",
    },
    {
      title: "Agrega tu primer producto",
      detail: "Con foto y precio aparece al instante en tu tienda.",
      done: false,
      action: "Agregar producto",
      href: "/products/new",
    },
  ];

  return (
    <section
      aria-labelledby="first-steps"
      className="bg-card rounded-xl border p-4 sm:p-5"
    >
      <h2 id="first-steps" className="font-bold">
        Deja tu tienda lista para vender
      </h2>
      <ol className="mt-2 divide-y">
        {steps.map(({ title, detail, done = true, action, href }, index) => (
          <li key={title} className="flex flex-wrap items-center gap-3 py-3.5">
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold",
                done ? "bg-tag text-tag-foreground" : "border",
              )}
            >
              {done ? (
                <Check aria-label="Listo" className="size-4" />
              ) : (
                index + 1
              )}
            </span>
            <div className="min-w-0 flex-1 basis-44">
              <p className="text-sm font-bold">{title}</p>
              <p className="text-muted-foreground text-sm">{detail}</p>
            </div>
            {!done && href && (
              <Button asChild variant="outline">
                <Link href={href}>{action}</Link>
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
