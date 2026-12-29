import Link from "next/link";

import { cn } from "@/lib/utils/utils";

export function AuthLink({
  className,
  ...props
}: React.ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "text-tag-foreground focus-visible:ring-ring/50 rounded-sm font-semibold outline-none hover:underline focus-visible:ring-3",
        className,
      )}
      {...props}
    />
  );
}
