import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import client from "../../../../shared/lib/api";
import { compressImage } from "../../../../shared/lib/compressImage";

import ArticleForm from "../../../ajoutarticles/components/ArticleForm";
import { getArticleFormData } from "../../../ajoutarticles/api/articleFormData.api";

function getArray(data, possibleKeys = []) {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of possibleKeys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

function getId(item, possibleKeys = []) {
  if (!item || typeof item !== "object") {
    return "";
  }

  for (const key of possibleKeys) {
    if (
      item[key] !== undefined &&
      item[key] !== null
    ) {
      return item[key];
    }
  }

  return "";
}

function getPhotoUrl(photo) {
  const value = photo?.url || photo?.photo || photo?.photo_url || "";
  if (!value || value.startsWith("http")) return value;
  return `${import.meta.env.VITE_API_URL || "http://localhost:3000"}${value.startsWith("/") ? "" : "/"}${value}`;
}

function ModifierArticle() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] =
    useState([]);
  const [etats, setEtats] = useState([]);
  const [typesAnnonce, setTypesAnnonce] =
    useState([]);

  const [images, setImages] = useState([]);
  const [initialPhotoIds, setInitialPhotoIds] = useState([]);

  const [form, setForm] = useState({
    titre: "",
    description: "",
    categoryId: "",
    subCategoryId: "",
    etatId: "",
    typeAnnonceId: "",
    souhaiteEchange: "",
  });

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          articleResponse,
          [
            categoriesResponse,
            subCategoriesResponse,
            etatsResponse,
            typesAnnonceResponse,
          ],
        ] = await Promise.all([
          client.get(`/articles/${id}`),
          getArticleFormData(),
        ]);

        if (cancelled) {
          return;
        }

        const article =
          articleResponse.data?.article ??
          articleResponse.data?.data ??
          articleResponse.data;

        if (!article) {
          throw new Error(
            "Article introuvable.",
          );
        }

        const loadedCategories = getArray(
          categoriesResponse.data,
          ["categories"],
        );

        const loadedSubCategories = getArray(
          subCategoriesResponse.data,
          [
            "subCategories",
            "subcategories",
          ],
        );

        const loadedEtats = getArray(
          etatsResponse.data,
          [
            "etatsArticles",
            "etats",
            "etatArticles",
            "etatArticle",
          ],
        );

        const loadedTypesAnnonce = getArray(
          typesAnnonceResponse.data,
          [
            "typesAnnonce",
            "typeAnnonces",
            "types",
            "typeAnnonce",
          ],
        );

        setCategories(loadedCategories);
        setSubCategories(
          loadedSubCategories,
        );
        setEtats(loadedEtats);
        setTypesAnnonce(
          loadedTypesAnnonce,
        );

        const subCategoryId =
          getId(article, [
            "Id_subCategories",
          ]) ||
          getId(article?.subCategory, [
            "Id_subCategories",
          ]);

        const categoryId =
          getId(
            article?.subCategory?.category,
            ["Id_categories"],
          ) ||
          getId(article?.subCategory, [
            "Id_categories",
          ]);

        const etatId =
          getId(article, [
            "Id_etatArticle",
          ]) ||
          getId(article?.etat, [
            "Id_etatArticle",
          ]) ||
          getId(article?.etatArticle, [
            "Id_etatArticle",
          ]);

        const typeAnnonceId =
          getId(article, [
            "Id_typeAnnonce",
          ]) ||
          getId(article?.typeAnnonce, [
            "Id_typeAnnonce",
          ]) ||
          getId(article?.TypeAnnonce, [
            "Id_typeAnnonce",
          ]);

        const souhaitsEchange =
          Array.isArray(
            article?.souhaitsEchange,
          )
            ? [...article.souhaitsEchange]
              .sort(
                (a, b) =>
                  (a?.ordre ?? 0) -
                  (b?.ordre ?? 0),
              )
              .map(
                (souhait) =>
                  souhait?.texte || "",
              )
              .filter(Boolean)
              .join(", ")
            : "";

        setForm({
          titre: article?.titre || "",

          description:
            article?.description || "",

          categoryId: categoryId
            ? String(categoryId)
            : "",

          subCategoryId: subCategoryId
            ? String(subCategoryId)
            : "",

          etatId: etatId
            ? String(etatId)
            : "",

          typeAnnonceId: typeAnnonceId
            ? String(typeAnnonceId)
            : "",

          souhaiteEchange: souhaitsEchange,
        });

        const existingPhotos = Array.isArray(
          article?.photos,
        )
          ? article.photos
          : [];

        setImages(existingPhotos.map((photo) => ({
          ...photo,
          preview: getPhotoUrl(photo),
        })));
        setInitialPhotoIds(existingPhotos.map((photo) => photo.Id_photosArticle));
      } catch (requestError) {
        if (cancelled) {
          return;
        }

        console.error(
          "Erreur chargement article :",
          requestError,
        );

        setError(
          requestError.response?.data
            ?.message ||
          requestError.response?.data
            ?.error ||
          requestError.message ||
          "Impossible de charger l'article.",
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadData();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleChange = (
    field,
    value,
  ) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleCategoryChange = (
    event,
  ) => {
    const value = event.target.value;

    setForm((currentForm) => ({
      ...currentForm,
      categoryId: value,
      subCategoryId: "",
    }));

    setError("");
    setSuccess("");
  };

  const handleTypeAnnonceChange = (
    event,
  ) => {
    const value = event.target.value;

    const selectedType =
      typesAnnonce.find(
        (type) =>
          String(
            type?.Id_typeAnnonce ??
            type?.id,
          ) === String(value),
      );

    const typeName = (
      selectedType?.nom ||
      selectedType?.name ||
      ""
    )
      .trim()
      .toLowerCase();

    const isExchange =
      typeName === "échange" ||
      typeName === "echange";

    setForm((currentForm) => ({
      ...currentForm,

      typeAnnonceId: value,

      souhaiteEchange: isExchange
        ? currentForm.souhaiteEchange
        : "",
    }));

    setError("");
    setSuccess("");
  };

  const handleImagesChange = (nextImages) => {
    setImages(nextImages);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError("");
    setSuccess("");

    const titre = form.titre.trim();

    const description =
      form.description.trim();

    if (!titre) {
      setError(
        "Le titre est obligatoire.",
      );
      return;
    }

    if (titre.length < 2) {
      setError(
        "Le titre doit contenir au moins 2 caractères.",
      );
      return;
    }

    if (!description) {
      setError(
        "La description est obligatoire.",
      );
      return;
    }

    if (description.length < 5) {
      setError(
        "La description doit contenir au moins 5 caractères.",
      );
      return;
    }

    if (!form.subCategoryId) {
      setError(
        "Veuillez sélectionner une sous-catégorie.",
      );
      return;
    }

    if (!form.etatId) {
      setError(
        "Veuillez sélectionner l'état de l'article.",
      );
      return;
    }

    if (!form.typeAnnonceId) {
      setError(
        "Veuillez choisir le type d'annonce.",
      );
      return;
    }

    const selectedType =
      typesAnnonce.find(
        (type) =>
          String(
            type?.Id_typeAnnonce ??
            type?.id,
          ) ===
          String(form.typeAnnonceId),
      );

    const typeName = (
      selectedType?.nom ||
      selectedType?.name ||
      ""
    )
      .trim()
      .toLowerCase();

    const isExchange =
      typeName === "échange" ||
      typeName === "echange";

    const wishes = isExchange
      ? form.souhaiteEchange
        .split(",")
        .map((item) =>
          item.trim(),
        )
        .filter(Boolean)
        .filter(
          (item, index, array) =>
            array.findIndex(
              (value) =>
                value.toLowerCase() ===
                item.toLowerCase(),
            ) === index,
        )
      : [];

    if (
      isExchange &&
      wishes.length === 0
    ) {
      setError(
        "Veuillez indiquer ce que vous recherchez en échange.",
      );
      return;
    }

    const payload = {
      titre,
      description,

      Id_subCategories:
        form.subCategoryId,

      Id_etatArticle:
        form.etatId,

      Id_typeAnnonce:
        form.typeAnnonceId,

      souhaitsEchange:
        isExchange
          ? wishes.join(", ")
          : "",
    };

    try {
      setIsSubmitting(true);

      await client.patch(
        `/articles/${id}`,
        payload,
      );

      const currentPhotoIds = images
        .map((image) => image?.Id_photosArticle)
        .filter(Boolean);
      const removedPhotoIds = initialPhotoIds.filter(
        (photoId) => !currentPhotoIds.includes(photoId),
      );

      await Promise.all(
        removedPhotoIds.map((photoId) => client.delete(`/articlePhoto/${photoId}`)),
      );

      const newImages = images.filter((image) => image?.file);
      if (newImages.length > 0) {
        const formData = new FormData();
        // Photos réduites : toutes partent dans une seule requête (6 Mo max)
        const files = await Promise.all(
          newImages.map((image) => compressImage(image.file)),
        );
        files.forEach((file) => formData.append("photos", file));
        await client.post(`/articlePhoto/article/${id}`, formData);
      }

      setSuccess(
        "Article modifié avec succès.",
      );

      setTimeout(() => {
        navigate(`/articles/${id}`);
      }, 700);
    } catch (requestError) {
      console.error(
        "Erreur modification article :",
        requestError,
      );

      const details =
        requestError.response?.data
          ?.details;

      let detailMessage = "";

      if (Array.isArray(details)) {
        detailMessage = details
          .map(
            (detail) =>
              detail?.message,
          )
          .filter(Boolean)
          .join(" ");
      }

      setError(
        detailMessage ||
        requestError.response?.data
          ?.message ||
        requestError.response?.data
          ?.error ||
        requestError.message ||
        "Impossible de modifier l'article.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!id) {
    return (
      <section className="flex h-full items-center justify-center">
        <p className="text-sm font-medium text-red-600">
          Identifiant de l'article manquant.
        </p>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="flex h-full items-center justify-center">
        <p className="text-sm font-medium text-muted">
          Chargement de l'article...
        </p>
      </section>
    );
  }

  return (
    <section className="h-full overflow-y-auto pb-8 px-1.5 pt-1">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="text-sm font-semibold text-muted transition hover:text-text"
          >
            ← Retour
          </button>

          <h1 className="mt-4 font-display text-xl font-bold text-text">
            Modifier mon article
          </h1>

          <p className="mt-2 text-sm text-muted">
            Modifie les informations de ton
            annonce.
          </p>
        </div>

        <ArticleForm
          form={form}
          categories={categories}
          subCategories={subCategories}
          etats={etats}
          typesAnnonce={typesAnnonce}
          images={images}
          error={error}
          success={success}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onCategoryChange={
            handleCategoryChange
          }
          onTypeAnnonceChange={
            handleTypeAnnonceChange
          }
          onImageChange={handleImagesChange}
          onSubmit={handleSubmit}
          submitLabel="Enregistrer les modifications"
        />
      </div>
    </section>
  );
}

export default ModifierArticle;
