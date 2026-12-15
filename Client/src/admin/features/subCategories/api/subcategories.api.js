import api from "../../../client.api";

const normalizeSubCategory = (subCategory) => {
  if (!subCategory) {
    return null;
  }

  const data = subCategory.dataValues || subCategory;

  const id =
    data.Id_subCategories ??
    data.Id_subcategories ??
    data.Id_subCategory ??
    data.Id_subcategory ??
    data.id_subCategories ??
    data.id_subcategories ??
    data.id_subCategory ??
    data.id_subcategory ??
    data.id ??
    data.Id ??
    data.ID;

  return {
    ...data,

    // On garantit que l'interface dispose toujours
    // de la propriété utilisée par AdminTags.
    // Les IDs sont des UUID : on ne fait PAS de Number().
    Id_subCategories: id !== undefined && id !== null
      ? String(id)
      : null,
  };
};

export const getAdminSubCategories = async (params = {}) => {
  const response = await api.get("/admin/subcategories", {
    params,
  });

  const data = response.data;

  /*
   * Le backend renvoie normalement :
   *
   * {
   *   subCategories: [...],
   *   pagination: {...}
   * }
   *
   * On normalise chaque sous-catégorie avant
   * de la transmettre à AdminTags.
   */
  if (Array.isArray(data)) {
    return {
      subCategories: data
        .map(normalizeSubCategory)
        .filter(Boolean),
    };
  }

  if (Array.isArray(data?.subCategories)) {
    return {
      ...data,
      subCategories: data.subCategories
        .map(normalizeSubCategory)
        .filter(Boolean),
    };
  }

  if (Array.isArray(data?.rows)) {
    return {
      ...data,
      subCategories: data.rows
        .map(normalizeSubCategory)
        .filter(Boolean),
    };
  }

  return {
    ...data,
    subCategories: [],
  };
};

export const getAdminSubCategory = async (id) => {
  const response = await api.get(`/admin/subcategories/${id}`);

  return normalizeSubCategory(response.data);
};

export const createAdminSubCategory = async (data) => {
  const response = await api.post(
    "/admin/subcategories",
    data,
  );

  return normalizeSubCategory(response.data);
};

export const updateAdminSubCategory = async (id, data) => {
  const response = await api.patch(
    `/admin/subcategories/${id}`,
    data,
  );

  return normalizeSubCategory(response.data);
};

export const deleteAdminSubCategory = async (id) => {
  const response = await api.delete(
    `/admin/subcategories/${id}`,
  );

  return response.data;
};

export default {
  getAdminSubCategories,
  getAdminSubCategory,
  createAdminSubCategory,
  updateAdminSubCategory,
  deleteAdminSubCategory,
};