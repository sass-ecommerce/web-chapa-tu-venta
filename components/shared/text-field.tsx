"use client";

import { useEffect, useRef } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Un campo de texto de TanStack Form con su etiqueta, ayuda y error. */
export function TextField({
  field,
  label,
  description,
  suffix,
  children,
  onValueChange = field.handleChange,
  ...input
}: {
  field: AnyFieldApi;
  label: string;
  description?: string;
  /** Texto o botón dentro del campo, al final. */
  suffix?: React.ReactNode;
  children?: React.ReactNode;
  onValueChange?: (value: string) => void;
} & Omit<React.ComponentProps<"input">, "onChange" | "value">) {
  const id = field.name;
  const control = useRef<HTMLInputElement>(null);

  // Lo escrito o autocompletado antes de cargar la página se ve en el campo,
  // pero el formulario no se enteró.
  useEffect(() => {
    const typed = control.current?.value;
    if (typed && field.state.value === "") field.handleChange(typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar
  }, []);

  const { errors } = field.state.meta;
  const invalid = errors.length > 0;

  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup className="bg-card h-10">
        <InputGroupInput
          ref={control}
          id={id}
          name={id}
          value={field.state.value}
          onChange={(event) => onValueChange(event.target.value)}
          onBlur={field.handleBlur}
          aria-invalid={invalid}
          aria-describedby={
            invalid
              ? `${id}-error`
              : description
                ? `${id}-description`
                : undefined
          }
          {...input}
        />
        {suffix && (
          <InputGroupAddon align="inline-end">{suffix}</InputGroupAddon>
        )}
      </InputGroup>
      {description && !invalid && (
        <FieldDescription id={`${id}-description`}>
          {description}
        </FieldDescription>
      )}
      <FieldError id={`${id}-error`} errors={errors.slice(0, 1)} />
      {children}
    </Field>
  );
}
