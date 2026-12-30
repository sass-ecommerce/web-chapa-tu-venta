import { useCallback, useEffect, useRef, useState } from "react";

import { uploadPhoto, type PhotoOwner } from "@/lib/api/uploads";

/** Sube fotos con su avance total (0 a 100) y la opción de cancelar. */
export function usePhotoUploads() {
  /** null cuando no se está subiendo nada. */
  const [progress, setProgress] = useState<number | null>(null);
  const controller = useRef<AbortController>(null);
  const cancel = useCallback(() => controller.current?.abort(), []);

  // Al salir de la pantalla no sigue subiendo.
  useEffect(() => cancel, [cancel]);

  /** Las claves en el mismo orden. Si una falla, las demás se terminan. */
  const upload = useCallback(
    async (files: File[], owner: PhotoOwner): Promise<string[]> => {
      if (files.length === 0) return [];
      const { signal } = (controller.current = new AbortController());
      const parts = files.map(() => 0);
      setProgress(0);
      try {
        const results = await Promise.allSettled(
          files.map((file, index) =>
            uploadPhoto(file, owner, {
              signal,
              onProgress: (part) => {
                parts[index] = part;
                const sum = parts.reduce((total, value) => total + value, 0);
                setProgress(Math.round((sum / parts.length) * 100));
              },
            }),
          ),
        );
        if (signal.aborted) throw new Error("Cancelaste la subida.");
        return results.map((result) => {
          if (result.status === "rejected") throw result.reason;
          return result.value;
        });
      } finally {
        setProgress(null);
      }
    },
    [],
  );

  return { progress, upload, cancel };
}
