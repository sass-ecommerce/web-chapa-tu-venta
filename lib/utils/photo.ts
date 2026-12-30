import { MAX_PHOTO_MB, PHOTO_TYPES } from "@/lib/config/constants";

/** Por qué no se puede usar ese archivo, o null si está bien. */
export function photoProblem(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) {
    return "Solo se pueden subir fotos JPG, PNG o WebP.";
  }
  return file.size > MAX_PHOTO_MB * 1024 * 1024
    ? `Cada foto puede pesar hasta ${MAX_PHOTO_MB} MB.`
    : null;
}

/**
 * Las mismas medidas que usa la app. El logo va en PNG para conservar la
 * transparencia; las demás en JPG, con fondo blanco si eran transparentes.
 */
const FORMATS = {
  photo: { type: "image/jpeg", extension: "jpg", maxSide: 1600 },
  logo: { type: "image/png", extension: "png", maxSide: 512 },
} as const;

export type PhotoFormat = keyof typeof FORMATS;

export interface CompressedPhoto {
  blob: Blob;
  fileName: string;
  contentType: string;
}

/**
 * Reduce la foto antes de subirla. Al redibujarla también se quitan los datos
 * ocultos del archivo, como el lugar donde se tomó.
 */
export async function compressPhoto(
  file: File,
  format: PhotoFormat,
): Promise<CompressedPhoto> {
  const { type, extension, maxSide } = FORMATS[format];
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error(`No pudimos leer “${file.name}”. Prueba con otra foto.`);
  });

  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d")!;
  context.imageSmoothingQuality = "high";
  if (type === "image/jpeg") {
    context.fillStyle = "white";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.75),
  );
  if (!blob) throw new Error(`No pudimos preparar “${file.name}”.`);
  return { blob, fileName: `foto.${extension}`, contentType: type };
}
