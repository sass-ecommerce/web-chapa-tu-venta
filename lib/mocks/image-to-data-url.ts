/**
 * La sesión simulada se guarda en el navegador, donde una dirección temporal
 * no sobrevive a la recarga: la foto se guarda reducida dentro del texto.
 */
export async function imageToDataUrl(file: File, size = 256) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, size / Math.min(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.85);
}
