import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  page = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Cuando ocupa toda la página, su título es el principal. */
  page?: boolean;
  children?: React.ReactNode;
}) {
  const Heading = page ? "h1" : "h2";

  return (
    <div
      data-slot="empty-state"
      className="bg-card flex flex-col items-center gap-1 rounded-xl border border-dashed px-6 py-16 text-center"
    >
      <Icon aria-hidden className="text-primary mb-3 size-7" />
      <Heading className="text-base font-bold">{title}</Heading>
      <p className="text-muted-foreground max-w-sm text-sm">{description}</p>
      {children && <div className="mt-5 flex gap-2">{children}</div>}
    </div>
  );
}
