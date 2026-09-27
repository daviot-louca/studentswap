import { TypeAnnonce } from "../../../models/index.js";

export const getAllTypeAnnonces = async () => {
  return await TypeAnnonce.findAll({
    order: [["nom", "ASC"]],
  });
};

export const getActiveTypeAnnonces = async () => {
  return await TypeAnnonce.findAll({
    where: {
      actif: true,
    },
    order: [["nom", "ASC"]],
  });
};

export const getTypeAnnonceById = async (id) => {
  const typeAnnonce = await TypeAnnonce.findByPk(id);

  if (!typeAnnonce) {
    const error = new Error("Type d'annonce introuvable.");
    error.statusCode = 404;
    throw error;
  }

  return typeAnnonce;
};

export const createTypeAnnonce = async (data) => {
  return await TypeAnnonce.create({
    nom: data.nom,
    actif: data.actif ?? true,
  });
};

export const updateTypeAnnonce = async (id, data) => {
  const typeAnnonce = await getTypeAnnonceById(id);

  await typeAnnonce.update(data);

  return typeAnnonce;
};

export const deleteTypeAnnonce = async (id) => {
  const typeAnnonce = await getTypeAnnonceById(id);

  await typeAnnonce.destroy();

  return {
    message: "Type d'annonce supprimé.",
  };
};