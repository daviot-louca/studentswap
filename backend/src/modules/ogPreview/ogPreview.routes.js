import { Router } from "express";
import fs from "fs/promises";

import { Article, ArticlePhoto } from "../../models/index.js";

/*
 * Aperçu des liens partagés (WhatsApp, Messenger, Discord…).
 * Ces robots n'exécutent pas le JavaScript : nginx leur envoie
 * /articles/:id ici, et on renvoie l'index.html du front avec les
 * balises Open Graph de l'annonce. Les navigateurs chargent ensuite
 * l'app React normalement.
 */
const router = Router();

const INDEX_PATH =
  process.env.FRONT_INDEX_PATH || "/var/www/studentswap/index.html";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const getFrontUrl = () =>
  (process.env.FRONT_URL || "https://swapply.loucadaviot.fr").replace(/\/$/, "");

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

const truncate = (value, max) => {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();

  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

// index.html relu seulement quand un nouveau build le remplace
let indexCache = { mtimeMs: 0, html: "" };

const readIndexHtml = async () => {
  const { mtimeMs } = await fs.stat(INDEX_PATH);

  if (mtimeMs !== indexCache.mtimeMs) {
    indexCache = { mtimeMs, html: await fs.readFile(INDEX_PATH, "utf8") };
  }

  return indexCache.html;
};

const buildMetaTags = ({ title, description, image, url }) => {
  const tags = [
    ["property", "og:type", "website"],
    ["property", "og:site_name", "Swapply"],
    ["property", "og:locale", "fr_FR"],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:url", url],
    ["name", "twitter:card", image ? "summary_large_image" : "summary"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ];

  if (image) {
    tags.push(["property", "og:image", image], ["name", "twitter:image", image]);
  }

  return tags
    .map(
      ([attribute, key, value]) =>
        `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`,
    )
    .join("\n  ");
};

const getArticlePreview = async (id) => {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  const article = await Article.findByPk(id, {
    attributes: ["Id_articles", "titre", "description", "est_vendu"],
    include: [
      {
        model: ArticlePhoto,
        as: "photos",
        attributes: ["url", "ordre"],
        required: false,
      },
    ],
  });

  if (!article) {
    return null;
  }

  const photo = [...(article.photos || [])].sort(
    (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0),
  )[0];

  // Les photos sont stockées en chemin relatif (anciennes : URL absolue)
  const image = photo?.url
    ? /^https?:\/\//.test(photo.url)
      ? photo.url
      : `${getFrontUrl()}/${photo.url.replace(/^\//, "")}`
    : `${getFrontUrl()}/images/icons/apple-touch-icon.png`;

  const prefix = article.est_vendu ? "[Déjà parti] " : "";

  return {
    title: truncate(`${prefix}${article.titre} – Swapply`, 90),
    description: truncate(
      article.description || "À donner ou à échanger près de chez toi sur Swapply.",
      200,
    ),
    image,
    url: `${getFrontUrl()}/articles/${article.Id_articles}`,
  };
};

router.get("/articles/:id", async (req, res) => {
  let html;

  try {
    html = await readIndexHtml();
  } catch (error) {
    console.error("index.html du front introuvable :", error?.message || error);
    return res.status(502).send("Front indisponible.");
  }

  try {
    const preview = await getArticlePreview(req.params.id);

    if (preview) {
      html = html
        .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(preview.title)}</title>`)
        .replace(
          /<meta name="description"[^>]*>/,
          `<meta name="description" content="${escapeHtml(preview.description)}" />`,
        )
        .replace("</head>", `  ${buildMetaTags(preview)}\n</head>`);
    }
  } catch (error) {
    // Sans aperçu, la page s'ouvre quand même
    console.error("Aperçu Open Graph impossible :", error?.message || error);
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  // Court : un titre ou une photo modifiés apparaissent vite dans les aperçus
  res.setHeader("Cache-Control", "public, max-age=300");

  return res.status(200).send(html);
});

export default router;
