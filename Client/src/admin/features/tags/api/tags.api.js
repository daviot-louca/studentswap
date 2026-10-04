import api from "../../../client.api";

export const getAdminTags = async (
  params = {},
) => {
  const response = await api.get(
    "/admin/tags",
    {
      params,
    },
  );

  return response.data;
};

export const getAdminTag = async (
  id,
) => {
  const tagId = String(id || "").trim();

  if (!tagId) {
    throw new Error(
      "L'identifiant du tag est obligatoire.",
    );
  }

  const response = await api.get(
    `/admin/tags/${tagId}`,
  );

  return response.data;
};

export const createAdminTag = async ({
  nom,
  Id_subCategories,
}) => {
  /*
   * IMPORTANT :
   * Id_subCategories est un UUID.
   * Ne surtout pas utiliser Number().
   */
  const subCategoryId =
    String(
      Id_subCategories || "",
    ).trim();

  if (!subCategoryId) {
    throw new Error(
      "La sous-catégorie est obligatoire.",
    );
  }

  const response = await api.post(
    "/admin/tags",
    {
      nom,
      Id_subCategories:
        subCategoryId,
    },
  );

  return response.data;
};

export const updateAdminTag = async (
  id,
  {
    nom,
    Id_subCategories,
  },
) => {
  const tagId =
    String(id || "").trim();

  const subCategoryId =
    String(
      Id_subCategories || "",
    ).trim();

  if (!tagId) {
    throw new Error(
      "L'identifiant du tag est obligatoire.",
    );
  }

  if (!subCategoryId) {
    throw new Error(
      "La sous-catégorie est obligatoire.",
    );
  }

  const response = await api.patch(
    `/admin/tags/${tagId}`,
    {
      nom,
      Id_subCategories:
        subCategoryId,
    },
  );

  return response.data;
};

export const deleteAdminTag = async (
  id,
) => {
  const tagId =
    String(id || "").trim();

  if (!tagId) {
    throw new Error(
      "L'identifiant du tag est obligatoire.",
    );
  }

  const response = await api.delete(
    `/admin/tags/${tagId}`,
  );

  return response.data;
};

export default {
  getAdminTags,
  getAdminTag,
  createAdminTag,
  updateAdminTag,
  deleteAdminTag,
};