import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import client from "../../../shared/lib/api";
import { compressImage } from "../../../shared/lib/compressImage";

import ArticleForm from "../components/ArticleForm";
import {
  detectSubCategory,
  getArticleFormData,
} from "../api/articleFormData.api";

function getArray(data, keys = []) {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of keys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.data?.data)) {
    return data.data.data;
  }

  return [];
}

function CreationArticle() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [etats, setEtats] = useState([]);
  const [typesAnnonce, setTypesAnnonce] = useState([]);

  const [images, setImages] = useState([]);

  const [form, setForm] = useState({
    titre: "",
    description: "",
    categoryId: "",
    subCategoryId: "",
    etatId: "",
    typeAnnonceId: "",
    souhaiteEchange: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sous-catégorie remplie automatiquement d'après le titre et la description,
  // tant que l'utilisateur n'en a pas choisi une lui-même.
  const [isSubCategoryAuto, setIsSubCategoryAuto] = useState(false);
  const [isSubCategoryManual, setIsSubCategoryManual] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      try {
        setIsLoading(true);
        setError("");

        const responses = await getArticleFormData();

        if (cancelled) {
          return;
        }

        const [
          categoriesResponse,
          subCategoriesResponse,
          etatsResponse,
          typesAnnonceResponse,
        ] = responses;

        setCategories(
          getArray(categoriesResponse.data, ["categories"]),
        );

        setSubCategories(
          getArray(subCategoriesResponse.data, [
            "subCategories",
            "subcategories",
          ]),
        );

        setEtats(
          getArray(etatsResponse.data, [
            "etatsArticles",
            "etats",
            "etatArticles",
            "etatArticle",
          ]),
        );

        setTypesAnnonce(
          getArray(typesAnnonceResponse.data, [
            "typesAnnonce",
            "typeAnnonces",
            "types",
            "typeAnnonce",
          ]),
        );
      } catch (requestError) {
        if (cancelled) {
          return;
        }

        console.error(
          "Erreur chargement formulaire article :",
          requestError,
        );

        setError(
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de charger les données du formulaire.",
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadFormData();

    return () => {
      cancelled = true;
    };
  }, []);

  // Détection lancée quand l'utilisateur quitte le titre ou la description
  // (et pas à chaque frappe) pour limiter les requêtes au backend.
  const handleTextBlur = async () => {
    const titre = form.titre.trim();

    if (isSubCategoryManual || titre.length < 3) {
      return;
    }

    try {
      const detected = await detectSubCategory(
        titre,
        form.description.trim(),
      );

      if (!detected?.Id_subCategories) {
        return;
      }

      setForm((currentForm) => ({
        ...currentForm,
        categoryId: String(detected.Id_categories),
        subCategoryId: String(detected.Id_subCategories),
      }));
      setIsSubCategoryAuto(true);
    } catch (requestError) {
      // La détection est un confort : en cas d'erreur,
      // l'utilisateur choisit simplement à la main.
      console.error(
        "Erreur détection sous-catégorie :",
        requestError,
      );
    }
  };

  const handleChange = (field, value) => {
    if (field === "subCategoryId") {
      setIsSubCategoryManual(true);
      setIsSubCategoryAuto(false);
    }

    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }));
  };

  const handleCategoryChange = (event) => {
    const value = event.target.value;

    setIsSubCategoryManual(true);
    setIsSubCategoryAuto(false);

    setForm((currentForm) => ({
      ...currentForm,
      categoryId: value,
      subCategoryId: "",
    }));
  };

  const handleTypeAnnonceChange = (event) => {
    const value = event.target.value;

    const selectedType = typesAnnonce.find(
      (type) =>
        String(
          type?.Id_typeAnnonce ?? type?.id,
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
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError("");
    setSuccess("");

    const cleanTitle = form.titre.trim();
    const cleanDescription = form.description.trim();

    if (!cleanTitle) {
      setError("Le titre est obligatoire.");
      return;
    }

    if (cleanTitle.length < 3) {
      setError(
        "Le titre doit contenir au moins 3 caractères.",
      );
      return;
    }

    if (!cleanDescription) {
      setError("La description est obligatoire.");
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

    const selectedType = typesAnnonce.find(
      (type) =>
        String(
          type?.Id_typeAnnonce ?? type?.id,
        ) === String(form.typeAnnonceId),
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

    const cleanExchange = isExchange
      ? form.souhaiteEchange
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .filter(
          (item, index, array) =>
            array.findIndex(
              (value) =>
                value.toLowerCase() ===
                item.toLowerCase(),
            ) === index,
        )
        .join(", ")
      : "";

    if (isExchange && !cleanExchange) {
      setError(
        "Veuillez indiquer ce que vous recherchez en échange.",
      );
      return;
    }

    const payload = {
      titre: cleanTitle,
      description: cleanDescription,
      Id_subCategories: form.subCategoryId,
      Id_etatArticle: form.etatId,
      Id_typeAnnonce: form.typeAnnonceId,
      souhaitsEchange: isExchange
        ? cleanExchange
        : undefined,
    };

    try {
      setIsSubmitting(true);

      const response = await client.post(
        "/articles",
        payload,
      );

      const createdArticle =
        response.data?.article ??
        response.data?.data ??
        null;

      if (!createdArticle?.Id_articles) {
        throw new Error(
          "L'article a été créé mais son identifiant est introuvable.",
        );
      }

      if (images.length > 0) {
        const formData = new FormData();

        // Photos réduites : toutes partent dans une seule requête (6 Mo max)
        const files = await Promise.all(
          images
            .filter((image) => image?.file)
            .map((image) => compressImage(image.file)),
        );

        files.forEach((file) => {
          formData.append(
            "photos",
            file,
          );
        });

        try {
          await client.post(
            `/articlePhoto/article/${createdArticle.Id_articles}`,
            formData,
          );
        } catch (photoError) {
          console.error(
            "Article créé mais erreur upload photos :",
            photoError,
          );

          setError(
            "L'article a été créé, mais les photos n'ont pas pu être envoyées.",
          );

          setTimeout(() => {
            navigate(
              `/articles/${createdArticle.Id_articles}`,
            );
          }, 1000);

          return;
        }
      }

      setSuccess(
        "Votre annonce a été créée avec succès.",
      );

      setTimeout(() => {
        navigate(
          `/articles/${createdArticle.Id_articles}`,
        );
      }, 500);
    } catch (requestError) {
      console.error(
        "Erreur création article :",
        requestError,
      );

      const details =
        requestError.response?.data?.details;

      const detailMessage = Array.isArray(details)
        ? details
          .map((detail) => detail?.message)
          .filter(Boolean)
          .join(" ")
        : "";

      setError(
        detailMessage ||
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        requestError.message ||
        "Impossible de créer l'annonce.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-full bg-background py-6 text-text">
        <div className="mx-auto w-full max-w-xl">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <div className="h-7 w-48 animate-pulse rounded-lg bg-gray-100" />

            <div className="mt-6 space-y-4">
              <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-28 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
              <div className="h-12 animate-pulse rounded-xl bg-gray-100" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full overflow-y-auto bg-background py-5 pb-28 text-text sm:py-7 lg:pb-8">
      <div className="mx-auto w-full max-w-xl lg:max-w-2xl">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-4 text-sm font-semibold text-muted transition hover:text-text"
          >
            ← Retour
          </button>

          <h1 className="text-2xl font-bold tracking-tight">
            Publier un article
          </h1>

          <p className="mt-1 text-sm text-muted">
            Donne une seconde vie à un objet et
            trouve quelqu'un que ça intéresse.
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
          onCategoryChange={handleCategoryChange}
          onTypeAnnonceChange={
            handleTypeAnnonceChange
          }
          onImageChange={setImages}
          onSubmit={handleSubmit}
          isSubCategoryAuto={isSubCategoryAuto}
          onTextBlur={handleTextBlur}
        />
      </div>
    </main>
  );
}

export default CreationArticle;
