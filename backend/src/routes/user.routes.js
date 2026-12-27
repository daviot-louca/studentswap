import { Router } from "express";

import auth from "../modules/aboutUsers/auth/auth.routes.js";
import user from "../modules/aboutUsers/users/users.routes.js";
import userPhoto from "../modules/aboutUsers/userPhotos/userPhotos.routes.js";
import favories from "../modules/aboutUsers/favoris/fav.routes.js";
import reports from "../modules/aboutUsers/reports/reports.routes.js";
import notifications from "../modules/aboutUsers/notifications/notifications.routes.js";
import notations from "../modules/aboutUsers/notations/notations.routes.js";
import pushSubscriptions from "../modules/aboutUsers/pushSubscriptions/pushSubscriptions.routes.js";
import abonnements from "../modules/aboutUsers/abonnements/abonnements.routes.js";
import blocages from "../modules/aboutUsers/blocages/blocages.routes.js";
import deviceTokens from "../modules/aboutUsers/deviceTokens/deviceTokens.routes.js";

import categories from "../modules/articles/categories/categories.routes.js";
import subCategories from "../modules/articles/subCategories/subCategories.routes.js";
import EtatArticle from "../modules/articles/etatArticle/etatArticle.routes.js";
import article from "../modules/articles/article/article.routes.js";
import tags from "../modules/articles/tags/tags.routes.js";
import articlePhoto from "../modules/articles/articlePhoto/articlePhoto.routes.js";
import propositionTroc from "../modules/articles/propositionTroc/propositionTroc.routes.js";
import ArticlesVus from "../modules/articles/ArticlesVus/articlesVus.routes.js";
import TypeAnnonce from "../modules/articles/TypeArticle/typeArticle.routes.js";

import regions from "../modules/country/regions/regions.routes.js";
import villes from "../modules/country/villes/villes.routes.js";

import badges from "../modules/badges/badges.routes.js";

import conversations from "../modules/conversations/conversations.routes.js";
import messages from "../chats/messages/messages.routes.js";
import rendezVous from "../modules/rendezVous/rendezVous.routes.js";


const router = Router();

/*
 * AUTH
 *
 * Les routes login/register restent accessibles sans JWT.
 * Elles possèdent leurs propres validations et rate limits.
 */
router.use("/auth", auth);

/*
 * UTILISATEURS
 *
 * Les routes privées doivent être protégées dans
 * users.routes.js avec AuthMiddleware.
 */
router.use("/users", user);

router.use("/userPhotos", userPhoto);

/*
 * ARTICLES
 */
router.use("/categories", categories);
router.use("/subCategories", subCategories);
router.use("/etatArticle", EtatArticle);
router.use("/articles", article);
router.use("/tags", tags);
router.use("/articlePhoto", articlePhoto);
router.use("/favories", favories);
router.use("/propositions", propositionTroc);
router.use("/articlesVus", ArticlesVus);
router.use("/typeAnnonce", TypeAnnonce);

/*
 * LOCALISATION
 *
 * Les données publiques peuvent rester accessibles.
 * Les routes d'administration/modification doivent être protégées
 * dans leurs modules respectifs.
 */
router.use("/regions", regions);
router.use("/villes", villes);
/*
 * SIGNALEMENTS
 */
router.use("/reports", reports);

/*
 * NOTIFICATIONS
 */
router.use("/notifications", notifications);
router.use("/push-subscriptions", pushSubscriptions);
/*
 * NOTES / AVIS
 */
router.use("/notations", notations);

/*
 * ABONNEMENTS
 */
router.use("/subscriptions", abonnements);

/*
 * BLOCAGES ET APPAREILS iOS
 */
router.use("/blocages", blocages);
router.use("/device-tokens", deviceTokens);

/*
 * BADGES ET RÉCAP DU MOIS
 */
router.use("/badges", badges);

/*
 * CONVERSATIONS
 */
router.use("/conversations", conversations);

/*
 * MESSAGES
 */
router.use("/messages", messages);

/*
 * POINTS SWAP ET RENDEZ-VOUS
 */
router.use("/", rendezVous);

export default router;
