"use client";

import { useEffect, useId, useRef } from "react";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { Check, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { categorySchema } from "@/lib/validations/category";

/** Escribe un nombre sobre la misma fila: Enter guarda y Escape cancela. */
export function CategoryNameForm({
  label,
  initialName = "",
  takenNames,
  pending,
  onSave,
  onCancel,
}: {
  label: string;
  initialName?: string;
  takenNames: string[];
  pending: boolean;
  /** `done` limpia el campo y deja el foco, para agregar varias seguidas. */
  onSave: (name: string, done: () => void) => void;
  onCancel: () => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const form = useForm({
    defaultValues: { name: initialName },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: categorySchema(takenNames) },
    onSubmit: ({ value }) => {
      if (pending) return;
      onSave(value.name.trim(), () => {
        form.reset();
        input.current?.focus();
      });
    },
  });

  useEffect(() => {
    // Después de que el menú de acciones se cierre y suelte el foco.
    const timer = setTimeout(() => input.current?.select());
    return () => clearTimeout(timer);
  }, []);

  return (
    <form
      noValidate
      aria-label={label}
      className="flex-1 py-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
    >
      <form.Field name="name">
        {(field) => {
          const invalid = field.state.meta.errors.length > 0;
          return (
            <>
              <div className="flex items-center gap-1.5">
                <Input
                  ref={input}
                  aria-label={label}
                  placeholder={label}
                  className="bg-card h-9 max-w-sm"
                  value={field.state.value}
                  // No se deshabilita al guardar: perdería el foco.
                  readOnly={pending}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? `${id}-error` : undefined}
                />
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Guardar"
                  disabled={pending}
                >
                  <Check />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Cancelar"
                  onClick={onCancel}
                >
                  <X />
                </Button>
              </div>
              <FieldError
                id={`${id}-error`}
                className="mt-1"
                errors={field.state.meta.errors.slice(0, 1)}
              />
            </>
          );
        }}
      </form.Field>
    </form>
  );
}
