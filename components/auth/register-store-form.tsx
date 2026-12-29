"use client";

import { useState } from "react";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { toast } from "sonner";

import { AuthError, AuthHeading } from "@/components/auth/auth-parts";
import { SubmitButton } from "@/components/auth/submit-button";
import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { STORE_WEB_DOMAIN } from "@/lib/config/constants";
import { useSignOut } from "@/lib/hooks/use-sign-out";
import { useCreateStore } from "@/lib/queries/account";
import { cleanDomain, suggestDomain } from "@/lib/utils/store-domain";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { storeSchema } from "@/lib/validations/account";

export function RegisterStoreForm() {
  const signOut = useSignOut();
  const createStore = useCreateStore();
  const busy = createStore.isPending || createStore.isSuccess;
  // La dirección sigue al nombre hasta que se escribe a mano.
  const [customDomain, setCustomDomain] = useState(false);

  const form = useForm({
    defaultValues: { name: "", domain: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: storeSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) =>
      createStore.mutate(storeSchema.parse(value), {
        onSuccess: () => toast.success("¡Tu tienda está lista!"),
      }),
  });

  return (
    <>
      <AuthHeading title="Registra tu tienda">
        Es lo último antes de empezar a vender.
      </AuthHeading>
      <AuthError error={createStore.error} />

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void form.handleSubmit();
        }}
      >
        <FieldGroup>
          <form.Field name="name">
            {(field) => (
              <TextField
                field={field}
                label="Nombre de la tienda"
                placeholder="Mi Tienda"
                autoComplete="organization"
                onValueChange={(name) => {
                  field.handleChange(name);
                  if (!customDomain) {
                    form.setFieldValue("domain", suggestDomain(name));
                  }
                }}
              />
            )}
          </form.Field>
          <form.Field name="domain">
            {(field) => (
              <TextField
                field={field}
                label="Dirección de tu tienda"
                description={`Compartirás ${field.state.value || "mi-tienda"}.${STORE_WEB_DOMAIN}. Después no se puede cambiar.`}
                placeholder="mi-tienda"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                onValueChange={(domain) => {
                  setCustomDomain(domain !== "");
                  field.handleChange(cleanDomain(domain));
                }}
                suffix={
                  <span className="hidden sm:inline">.{STORE_WEB_DOMAIN}</span>
                }
              />
            )}
          </form.Field>
          <SubmitButton busy={busy}>
            {createStore.isPending ? "Creando tu tienda…" : "Crear mi tienda"}
          </SubmitButton>
          <Button
            type="button"
            variant="ghost"
            className="h-10"
            disabled={busy}
            onClick={signOut}
          >
            Cerrar sesión
          </Button>
        </FieldGroup>
      </form>
    </>
  );
}
