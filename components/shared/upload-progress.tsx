/** Avance de una subida, con su barra. */
export function UploadProgress({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div data-slot="upload-progress" className="w-full">
      <p aria-hidden className="mb-1.5 text-sm font-semibold tabular-nums">
        {label} {value}%
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className="bg-muted h-1.5 overflow-hidden rounded-full"
      >
        <div
          className="bg-primary h-full rounded-full transition-[width] motion-reduce:transition-none"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
