/*
 * Réduit une photo avant l'envoi : une photo de téléphone dépasse
 * souvent la limite du serveur (6 Mo par requête, nginx). Redimensionnée
 * à 1920 px et réencodée en JPEG, elle pèse en général moins de 1 Mo.
 *
 * GIF (animation) et fichiers déjà légers sont envoyés tels quels.
 * Si le navigateur ne sait pas décoder l'image, l'original est conservé.
 */
const MAX_DIMENSION = 1920;
const JPEG_QUALITY = 0.82;
const ALREADY_SMALL = 500 * 1024;

const loadImage = async (file) => {
  // Applique l'orientation EXIF : sinon certaines photos sont tournées
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Navigateur ancien : on retombe sur <img>
    }
  }

  const url = URL.createObjectURL(file);

  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
};

export async function compressImage(file) {
  if (
    !(file instanceof Blob) ||
    !file.type?.startsWith("image/") ||
    file.type === "image/gif" ||
    file.size <= ALREADY_SMALL
  ) {
    return file;
  }

  try {
    const image = await loadImage(file);
    const width = image.width;
    const height = image.height;
    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const name = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";

    return new File([blob], name, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.error("Compression photo impossible :", error);
    return file;
  }
}
