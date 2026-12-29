import { CircleAlert } from "lucide-react";

import { GoogleIcon } from "@/components/auth/google-icon";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function AuthHeading({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      <p className="text-muted-foreground mt-1 mb-7 text-sm">{children}</p>
    </>
  );
}

export function AuthError({ error }: { error?: Error | null }) {
  if (!error) return null;
  return (
    <p
      role="alert"
      className="border-destructive/30 bg-destructive/10 text-destructive mb-5 flex gap-2 rounded-lg border p-3 text-sm"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {error.message}
    </p>
  );
}

export function GoogleButton({
  disabled,
  pending,
  onClick,
}: {
  disabled: boolean;
  pending: boolean;
  onClick: () => void;
}) {
  return (
    <>
      <div className="text-muted-foreground my-6 flex items-center gap-3 text-xs">
        <Separator className="flex-1" />o continúa con
        <Separator className="flex-1" />
      </div>
      <Button
        variant="outline"
        className="bg-card h-10 w-full"
        disabled={disabled}
        onClick={onClick}
      >
        <GoogleIcon />
        {pending ? "Conectando…" : "Continuar con Google"}
      </Button>
    </>
  );
}

export function AuthFooter({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground mt-7 text-center text-sm">{children}</p>
  );
}
