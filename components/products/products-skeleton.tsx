import { Skeleton } from "@/components/ui/skeleton";

export function ProductsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Cargando productos</span>
      <div className="bg-card hidden divide-y rounded-xl border md:block">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 p-4">
            <Skeleton className="size-12 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-72 max-w-full" />
            </div>
            <Skeleton className="h-7 w-20" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="bg-card space-y-3 rounded-xl border p-2 pb-4">
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-7 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
