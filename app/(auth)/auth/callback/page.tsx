import type { Metadata } from "next";

import { GoogleCallback } from "@/components/auth/google-callback";

export const metadata: Metadata = { title: "Conectando con Google" };

export default function GoogleCallbackPage() {
  return <GoogleCallback />;
}
