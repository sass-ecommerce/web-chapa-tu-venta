import { toast } from "sonner";

/** En el celular abre el menú de compartir; en la computadora copia el enlace. */
export async function shareLink(title: string, url: string) {
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      // Cerró el menú sin compartir.
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast.success("Enlace copiado");
  } catch {
    toast.error("Tu navegador no dejó copiar el enlace.");
  }
}
