import fs from "fs";
import path from "path";

export const uploadMessagePhoto = async (file) => {
  if (!file) {
    const error = new Error("Aucune photo fournie.");

    error.statusCode = 400;

    throw error;
  }

  return {
    photo_url: `/uploads/messages/${file.filename}`,
  };
};

export const deleteMessagePhoto = async (photoUrl) => {
  if (!photoUrl) {
    return;
  }

  const filename = path.basename(photoUrl);

  const filePath = path.join(process.cwd(), "uploads", "messages", filename);

  if (fs.existsSync(filePath)) {
    await fs.promises.unlink(filePath);
  }
};
