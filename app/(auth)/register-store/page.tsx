import type { Metadata } from "next";

import { RegisterStoreForm } from "@/components/auth/register-store-form";

export const metadata: Metadata = { title: "Registra tu tienda" };

export default function RegisterStorePage() {
  return <RegisterStoreForm />;
}
