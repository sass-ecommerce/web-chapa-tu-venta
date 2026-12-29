"use client";

import { useState } from "react";
import type { AnyFieldApi } from "@tanstack/react-form";
import { Check, Circle, Eye, EyeOff } from "lucide-react";

import { TextField } from "@/components/shared/text-field";
import { InputGroupButton } from "@/components/ui/input-group";
import { PASSWORD_RULES } from "@/lib/validations/auth";
import { cn } from "@/lib/utils/utils";

/** Con `isNew` muestra lo que debe tener y lo va marcando al escribir. */
export function PasswordField({
  field,
  label = "Contraseña",
  isNew = false,
}: {
  field: AnyFieldApi;
  label?: string;
  isNew?: boolean;
}) {
  const [shown, setShown] = useState(false);

  return (
    <TextField
      field={field}
      label={label}
      type={shown ? "text" : "password"}
      autoComplete={isNew ? "new-password" : "current-password"}
      suffix={
        <InputGroupButton
          size="icon-sm"
          aria-label={shown ? "Ocultar contraseña" : "Mostrar contraseña"}
          onClick={() => setShown(!shown)}
        >
          {shown ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      }
    >
      {isNew && (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          {PASSWORD_RULES.map(({ label: rule, test }) => {
            const met = test(field.state.value);
            const Icon = met ? Check : Circle;
            return (
              <li
                key={rule}
                className={cn(
                  "flex items-center gap-1.5",
                  met ? "text-success font-medium" : "text-muted-foreground",
                )}
              >
                <Icon aria-hidden className="size-3.5" />
                {rule}
                <span className="sr-only">{met ? ", listo" : ", falta"}</span>
              </li>
            );
          })}
        </ul>
      )}
    </TextField>
  );
}
