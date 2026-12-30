import { apiRequest, isRejection } from "@/lib/api/client";
import {
  compressPhoto,
  type CompressedPhoto,
  type PhotoFormat,
} from "@/lib/utils/photo";

export interface PhotoOwner {
  folder: "products" | "collections" | "stores";
  id: string;
}

interface UploadOptions {
  signal: AbortSignal;
  /** De 0 a 1. */
  onProgress: (progress: number) => void;
}

const ATTEMPTS = 3;
const RETRY_DELAY_MS = 800;
/** Sin avance durante este tiempo, se da por perdida la conexión. */
const STALL_MS = 30_000;

/** fetch no informa el avance de una subida: por eso XMLHttpRequest. */
const putFile = (
  url: string,
  { blob, contentType }: CompressedPhoto,
  { signal, onProgress }: UploadOptions,
) =>
  new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    const fail = () =>
      reject(
        new Error("No se pudo subir la foto. Revisa tu conexión y reintenta."),
      );
    const cancel = () => request.abort();
    let stall = setTimeout(cancel, STALL_MS);

    request.upload.onprogress = ({ loaded, total }) => {
      clearTimeout(stall);
      stall = setTimeout(cancel, STALL_MS);
      if (total > 0) onProgress(loaded / total);
    };
    request.onload = () => (request.status === 200 ? resolve() : fail());
    request.onerror = fail;
    request.onabort = fail;
    request.onloadend = () => {
      clearTimeout(stall);
      signal.removeEventListener("abort", cancel);
    };
    signal.addEventListener("abort", cancel);

    request.open("PUT", url);
    request.setRequestHeader("Content-Type", contentType);
    request.send(blob);
  });

/** Las que ya se subieron: si algo falla después, no se vuelven a enviar. */
const uploadedKeys = new WeakMap<File, { ownerId: string; key: string }>();

/** De una en una: abrir varias fotos grandes a la vez agota la memoria. */
let compressing: Promise<unknown> = Promise.resolve();
const compressInTurn = (file: File, format: PhotoFormat) => {
  const result = compressing.then(() => compressPhoto(file, format));
  compressing = result.catch(() => undefined);
  return result;
};

/** Sube una foto directo a S3 y devuelve la clave con la que se asocia. */
export async function uploadPhoto(
  file: File,
  owner: PhotoOwner,
  options: UploadOptions,
): Promise<string> {
  const { signal, onProgress } = options;
  const done = uploadedKeys.get(file);
  if (done?.ownerId === owner.id) {
    onProgress(1);
    return done.key;
  }

  const photo = await compressInTurn(
    file,
    owner.folder === "stores" ? "logo" : "photo",
  );
  for (let attempt = 1; ; attempt += 1) {
    signal.throwIfAborted();
    try {
      const { uploadUrl, key } = await apiRequest<{
        uploadUrl: string;
        key: string;
      }>("/storage/presigned-upload", {
        method: "POST",
        body: {
          folder: owner.folder,
          fileName: photo.fileName,
          contentType: photo.contentType,
          primaryIdentifier: owner.id,
        },
      });
      signal.throwIfAborted();
      await putFile(uploadUrl, photo, options);
      uploadedKeys.set(file, { ownerId: owner.id, key });
      return key;
    } catch (error) {
      if (signal.aborted || isRejection(error) || attempt === ATTEMPTS) {
        throw error;
      }
      onProgress(0);
      await new Promise((resolve) =>
        setTimeout(resolve, RETRY_DELAY_MS * attempt),
      );
    }
  }
}
