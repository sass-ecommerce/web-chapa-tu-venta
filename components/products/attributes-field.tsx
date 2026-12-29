"use client";

import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ATTRIBUTE_SUGGESTIONS, ATTRIBUTE_TYPES } from "@/lib/config/constants";
import {
  isDuplicate,
  isIncomplete,
  type AttributeRow,
} from "@/lib/utils/product-form";

export function AttributesField({
  rows,
  onChange,
  showMissing,
}: {
  rows: AttributeRow[];
  onChange: (rows: AttributeRow[]) => void;
  /** Los valores que faltan solo se marcan después de intentar guardar. */
  showMissing: boolean;
}) {
  const update = (key: string, patch: Partial<AttributeRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  return (
    <div data-slot="attributes-field" className="flex flex-col gap-4">
      {rows.map((row, index) => {
        const error = isDuplicate(row, rows)
          ? "Este valor ya está agregado."
          : showMissing && isIncomplete(row)
            ? "Escribe el valor o quita el atributo."
            : null;
        const suggestions =
          row.value === ""
            ? (ATTRIBUTE_SUGGESTIONS[row.attributeKey] ?? []).filter(
                (value) =>
                  !isDuplicate({ ...row, value }, rows) || value === row.value,
              )
            : [];
        // Un tipo que ya no está en la lista se conserva tal como se guardó.
        const known = ATTRIBUTE_TYPES.some(
          ({ key }) => key === row.attributeKey,
        );

        return (
          <div key={row.key} role="group" aria-label={`Atributo ${index + 1}`}>
            <div className="flex items-center gap-2">
              <Select
                value={row.attributeKey}
                onValueChange={(attributeKey) =>
                  update(row.key, {
                    attributeKey,
                    attributeLabel:
                      ATTRIBUTE_TYPES.find(({ key }) => key === attributeKey)
                        ?.label ?? row.attributeLabel,
                    value: "",
                  })
                }
              >
                <SelectTrigger
                  aria-label="Tipo de atributo"
                  className="bg-card w-36 shrink-0 data-[size=default]:h-10 sm:w-48"
                >
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  {!known && row.attributeKey && (
                    <SelectItem value={row.attributeKey}>
                      {row.attributeLabel}
                    </SelectItem>
                  )}
                  {ATTRIBUTE_TYPES.map(({ key, label }) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                aria-label={`Valor de ${row.attributeLabel || "atributo"}`}
                placeholder={
                  !row.attributeKey
                    ? "Elige primero el tipo"
                    : row.attributeKey === "weight"
                      ? "En gramos, ej. 250"
                      : "Escribe o elige"
                }
                className="bg-card h-10"
                value={row.value}
                disabled={!row.attributeKey}
                onChange={(event) =>
                  update(row.key, { value: event.target.value })
                }
                aria-invalid={error !== null}
                aria-describedby={error ? `${row.key}-error` : undefined}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Quitar el atributo ${index + 1}`}
                onClick={() =>
                  onChange(rows.filter(({ key }) => key !== row.key))
                }
              >
                <X />
              </Button>
            </div>
            {error && (
              <p
                id={`${row.key}-error`}
                role="alert"
                className="text-destructive mt-1.5 text-sm"
              >
                {error}
              </p>
            )}
            {suggestions.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {suggestions.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => update(row.key, { value })}
                  >
                    {value}
                  </Button>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        className="bg-card self-start"
        onClick={() =>
          onChange([
            ...rows,
            {
              key: crypto.randomUUID(),
              attributeKey: "",
              attributeLabel: "",
              value: "",
            },
          ])
        }
      >
        <Plus /> Agregar atributo
      </Button>
    </div>
  );
}
