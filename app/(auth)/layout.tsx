import { AuthGate } from "@/components/auth/auth-gate";
import { ProductPhoto } from "@/components/shared/product-photo";
import { PriceTag } from "@/components/shared/price-tag";
import { Logo } from "@/components/shared/logo";
import { mockProducts } from "@/lib/mocks/mock-products";
import { cn } from "@/lib/utils/utils";

const SHELF = [0, 8, 2, 4].map((index) => mockProducts[index]);

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <header>
          <Logo />
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <AuthGate>{children}</AuthGate>
          </div>
        </main>
      </div>

      {/* Vitrina: los productos cuelgan a distinta altura, con su etiqueta. */}
      <aside
        aria-hidden
        className="bg-tag hidden place-items-center overflow-hidden border-l p-10 lg:grid"
      >
        <div className="grid w-full max-w-md grid-cols-2 gap-5">
          {SHELF.map((product, i) => (
            <div
              key={product.id}
              className={cn(
                "bg-card rounded-xl border p-2",
                i % 2 === 1 ? "translate-y-10" : "",
              )}
            >
              <ProductPhoto product={product} sizes="220px" />
              <div className="flex flex-col items-start gap-2 px-1 pt-3 pb-1">
                <span className="w-full truncate text-sm font-bold">
                  {product.name}
                </span>
                <PriceTag value={product.basePrice} />
              </div>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
