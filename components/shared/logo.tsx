import { cn } from "@/lib/utils/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      data-slot="logo"
      className={cn(
        "inline-flex items-center gap-2 text-[15px] font-extrabold tracking-tight",
        className,
      )}
    >
      <span
        aria-hidden
        className="price-tag bg-primary block size-6 -rotate-6 [--cut:0.6rem]"
      />
      Chapa Tu Venta
    </span>
  );
}
