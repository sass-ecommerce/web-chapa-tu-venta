"use client";

import type { AnyFieldApi } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { TextField } from "@/components/shared/text-field";
import { Button } from "@/components/ui/button";
import { useCountdown } from "@/lib/hooks/use-countdown";

const RESEND_SECONDS = 30;

/** El código del correo, con la opción de pedir otro cada 30 segundos. */
export function CodeField({
  field,
  resend,
}: {
  field: AnyFieldApi;
  resend: () => Promise<void>;
}) {
  const { left, restart } = useCountdown(RESEND_SECONDS);
  const resendMutation = useMutation({
    mutationFn: resend,
    onSuccess: () => {
      restart();
      toast.success("Te enviamos un código nuevo.");
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <TextField
      field={field}
      label="Código de verificación"
      description="Son 6 números. Si no lo ves, revisa tu carpeta de spam."
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      className="font-semibold tracking-[0.3em] tabular-nums"
      onValueChange={(value) => field.handleChange(value.replace(/\D/g, ""))}
    >
      <Button
        type="button"
        variant="link"
        className="text-tag-foreground h-6 w-fit! p-0 tabular-nums"
        disabled={left > 0 || resendMutation.isPending}
        onClick={() => resendMutation.mutate()}
      >
        {left > 0 ? `Reenviar en ${left} s` : "Reenviar código"}
      </Button>
    </TextField>
  );
}
