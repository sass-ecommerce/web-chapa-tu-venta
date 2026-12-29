"use client";

import { revalidateLogic, useForm, useStore } from "@tanstack/react-form";
import { toast } from "sonner";

import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { FieldGroup } from "@/components/ui/field";
import { useUpdateProfile } from "@/lib/queries/account";
import type { SessionUser } from "@/lib/types/session";
import { focusFirstError } from "@/lib/utils/focus-first-error";
import { profileSchema } from "@/lib/validations/account";

export function ProfileForm({ user }: { user: SessionUser }) {
  const updateProfile = useUpdateProfile();
  const form = useForm({
    // Al guardar cambia `user` y con él lo que se considera "sin cambios".
    defaultValues: { firstName: user.firstName, lastName: user.lastName },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: profileSchema },
    onSubmitInvalid: focusFirstError,
    onSubmit: ({ value }) =>
      updateProfile.mutate(profileSchema.parse(value), {
        onSuccess: (session) => {
          const { firstName, lastName } = session.user;
          form.reset({ firstName, lastName });
          toast.success("Datos guardados");
        },
        onError: () =>
          toast.error("No se pudo guardar. Tus cambios siguen aquí."),
      }),
  });
  const { firstName, lastName } = useStore(form.store, (state) => state.values);
  const dirty = firstName !== user.firstName || lastName !== user.lastName;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (dirty) void form.handleSubmit();
      }}
    >
      <FieldGroup>
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <form.Field name="firstName">
            {(field) => (
              <TextField
                field={field}
                label="Nombre"
                autoComplete="given-name"
                disabled={updateProfile.isPending}
              />
            )}
          </form.Field>
          <form.Field name="lastName">
            {(field) => (
              <TextField
                field={field}
                label="Apellido"
                autoComplete="family-name"
                disabled={updateProfile.isPending}
              />
            )}
          </form.Field>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0 text-sm">
            <p className="font-medium">Correo electrónico</p>
            <p className="text-muted-foreground break-all">{user.email}</p>
          </div>
          <Button
            type="submit"
            size="lg"
            className="px-3.5 font-bold"
            disabled={!dirty || updateProfile.isPending}
          >
            {updateProfile.isPending ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
