import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      data-slot="back-link"
      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 mb-2 inline-flex max-w-full items-center gap-1.5 rounded-md py-1 text-sm font-medium transition-colors outline-none focus-visible:ring-3"
    >
      <ArrowLeft aria-hidden className="size-4 shrink-0" />
      <span className="truncate">{children}</span>
    </Link>
  );
}
