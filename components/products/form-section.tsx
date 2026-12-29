/** Marca lo que cambió respecto a lo guardado. */
export function ChangedMark() {
  return (
    <span className="text-tag-foreground inline-flex items-center gap-1.5 text-xs font-semibold">
      <span aria-hidden className="bg-primary size-1.5 rounded-full" />
      Cambiado
    </span>
  );
}

export function PreviousValue({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground truncate text-xs">Antes: {children}</p>
  );
}

export function FormSection({
  title,
  hint,
  changed,
  children,
}: {
  title: string;
  hint?: string;
  changed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      data-slot="form-section"
      aria-label={title}
      className="bg-card rounded-xl border p-4 sm:p-5"
    >
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <div>
          <h2 className="font-bold">{title}</h2>
          {hint && <p className="text-muted-foreground text-xs">{hint}</p>}
        </div>
        {changed && <ChangedMark />}
      </div>
      {children}
    </section>
  );
}
