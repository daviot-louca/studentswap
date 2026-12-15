import { PointSwap, RendezVous, Ville } from "../../../models/index.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const assertVille = async (Id_villes) => {
  if (Id_villes && !(await Ville.findByPk(Id_villes, { attributes: ["Id_villes"] }))) {
    throw createError("Ville introuvable.", 400);
  }
};

export const getAdminPointsSwapService = () =>
  PointSwap.findAll({
    include: [
      {
        model: Ville,
        as: "ville",
        attributes: ["Id_villes", "nom"],
        required: false,
      },
    ],
    order: [
      ["actif", "DESC"],
      ["nom", "ASC"],
    ],
  });

export const createAdminPointSwapService = async (data) => {
  await assertVille(data.Id_villes);

  const now = new Date();

  return PointSwap.create({
    ...data,
    Id_villes: data.Id_villes || null,
    actif: data.actif ?? true,
    created_at: now,
    updated_at: now,
  });
};

export const updateAdminPointSwapService = async (id, data) => {
  const point = await PointSwap.findByPk(id);

  if (!point) {
    throw createError("Point Swap introuvable.", 404);
  }

  await assertVille(data.Id_villes);

  await point.update({ ...data, updated_at: new Date() });

  return point;
};

/*
 * Un point déjà utilisé par des rendez-vous est désactivé au lieu
 * d'être supprimé : l'historique des rendez-vous reste lisible.
 */
export const deleteAdminPointSwapService = async (id) => {
  const point = await PointSwap.findByPk(id);

  if (!point) {
    throw createError("Point Swap introuvable.", 404);
  }

  const used = await RendezVous.count({ where: { Id_points_swap: id } });

  if (used > 0) {
    await point.update({ actif: false, updated_at: new Date() });

    return { deleted: false, deactivated: true };
  }

  await point.destroy();

  return { deleted: true, deactivated: false };
};
