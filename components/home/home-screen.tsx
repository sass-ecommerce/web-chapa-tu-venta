"use client";

import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";

import { FirstSteps } from "@/components/home/first-steps";
import { RecentProducts } from "@/components/home/recent-products";
import { StoreBanner } from "@/components/home/store-banner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollections } from "@/lib/queries/collections";
import { useProductsPage } from "@/lib/queries/products";
import {
  useProductsStore,
  type ProductStatus,
} from "@/lib/stores/products-store";
import { useSessionStore } from "@/lib/stores/session-store";

export function HomeScreen() {
  const session = useSessionStore((state) => state.session);
  const { clearFilters, setStatus } = useProductsStore();
  const recent = useProductsPage({ page: 1, limit: 5 });
  const active = useProductsPage({ page: 1, limit: 1, isActive: true });
  const collections = useCollections();

  if (!session?.tenant) return null;

  const total = recent.data?.meta.total;
  const visible = active.data?.meta.total;
  const openProducts = (status: ProductStatus) => () => {
    clearFilters();
    setStatus(status);
  };
  const summary = [
    {
      label: "Productos visibles",
      value: visible,
      failed: active.isError,
      href: "/products",
      onClick: openProducts("active"),
    },
    {
      label: "Productos pausados",
      value:
        total === undefined || visible === undefined
          ? undefined
          : total - visible,
      failed: active.isError || recent.isError,
      href: "/products",
      onClick: openProducts("paused"),
    },
    {
      label: "Colecciones",
      value: collections.data?.length,
      failed: collections.isError,
      href: "/collections",
    },
  ];

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold tracking-tight">
            Hola, {session.user.firstName}
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm">
            Así está tu tienda hoy.
          </p>
        </div>
        <Button asChild size="lg" className="px-3.5 font-bold">
          <Link href="/products/new">
            <Plus /> Nuevo producto
          </Link>
        </Button>
      </div>

      <StoreBanner tenant={session.tenant} />

      {total === 0 ? (
        <FirstSteps tenant={session.tenant} />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1fr_17rem]">
          <RecentProducts query={recent} />
          <ul
            aria-label="Resumen"
            className="bg-card order-first divide-y overflow-hidden rounded-xl border lg:order-none"
          >
            {summary.map(({ label, value, failed, href, onClick }) => (
              <li key={label}>
                <Link
                  href={href}
                  onClick={onClick}
                  className="hover:bg-muted focus-visible:ring-ring/50 flex h-13 items-center gap-2 px-4 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-inset"
                >
                  <span className="flex-1">{label}</span>
                  {value !== undefined ? (
                    <span className="text-base font-extrabold tabular-nums">
                      {value.toLocaleString("es-PE")}
                    </span>
                  ) : failed ? (
                    <span aria-label="No disponible">—</span>
                  ) : (
                    <Skeleton className="h-5 w-7" />
                  )}
                  <ChevronRight
                    aria-hidden
                    className="text-muted-foreground size-4"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
