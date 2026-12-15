import fs from "fs/promises";
import sharp from "sharp";

/*
 * Supprime les métadonnées des photos envoyées (EXIF, GPS, modèle
 * du téléphone...). Une photo prise au téléphone contient souvent la
 * position exacte où elle a été prise : la publier tel quel révélerait
 * par exemple l'adresse de l'utilisateur (RGPD : minimisation des données).
 *
 * rotate() applique l'orientation EXIF avant de la retirer, sinon
 * certaines photos s'afficheraient tournées.
 */
const stripFile = async (file) => {
  try {
    const buffer = await sharp(file.path, { animated: true })
      .rotate()
      .toBuffer();

    await fs.writeFile(file.path, buffer);
    file.size = buffer.length;
  } catch (error) {
    // Format non géré par sharp (ex : HEIC) : la photo est conservée
    console.error(
      "Métadonnées photo non supprimées :",
      file.originalname,
      error?.message || error,
    );
  }
};

const stripImageMetadata = async (req, _res, next) => {
  const files = [
    ...(req.file ? [req.file] : []),
    ...(Array.isArray(req.files) ? req.files : []),
  ];

  await Promise.all(files.map(stripFile));

  next();
};

export default stripImageMetadata;
