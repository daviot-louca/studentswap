import { Router } from "express";
//dossier modules puis about users
import auth from "../modules/aboutUsers/auth/auth.routes.js";
import user from "../modules/aboutUsers/users/users.routes.js"
import favories from "../modules/aboutUsers/favoris/fav.routes.js"
import userPhoto from "../modules/aboutUsers/userPhotos/userPhotos.routes.js";
import roles from "../modules/aboutUsers/roles/roles.routes.js"
import reports from "../modules/aboutUsers/reports/reports.routes.js";
import notations from "../modules/aboutUsers/notations/notations.routes.js";
import notifications from "../modules/aboutUsers/notifications/notifications.routes.js";
import abonnements from "../modules/aboutUsers/abonnements/abonnements.routes.js";

//dossier modules puis articles
import categories from "../modules/articles/categories/categories.routes.js"
import subCategories from "../modules/articles/subCategories/subCategories.routes.js"
import EtatArticle from "../modules/articles/etatArticle/etatArticle.routes.js";
import article from "../modules/articles/article/article.routes.js"
import tags from "../modules/articles/tags/tags.routes.js"
import articlePhoto from "../modules/articles/articlePhoto/articlePhoto.routes.js";
import propositionTroc from "../modules/articles/propositionTroc/propositionTroc.routes.js";
import ArticlesVus from "../modules/articles/ArticlesVus/articlesVus.routes.js";
import TypeAnnonce from "../modules/articles/TypeArticle/typeArticle.routes.js";
//dossier modules puis country
import regions from "../modules/country/regions/regions.routes.js"
import villes from "../modules/country/villes/villes.routes.js"

//dossier modules puis conversations
import conversations from "../modules/conversations/conversations.routes.js";

//dossier chat 
import messages from "../chats/messages/messages.routes.js"


const router = Router();

router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "StudentSwap API",
  });
});

router.use("/auth", auth);
router.use("/users",user);
router.use("/userPhotos",userPhoto)
router.use("/categories",categories)
router.use("/subCategories",subCategories)
router.use("/etatArticle",EtatArticle)
router.use("/articles",article)
router.use("/tags",tags)
router.use("/articlePhoto",articlePhoto)
router.use("/favories",favories)
router.use("/propositions",propositionTroc)
router.use("/regions",regions)
router.use("/villes",villes)
router.use("/roles",roles)
router.use("/conversations", conversations);
router.use("/reports", reports);
router.use("/notifications",notifications)
router.use("/subscriptions", abonnements);
router.use("/notations",notations)
router.use("/articlesVus",ArticlesVus)
router.use("/messages", messages);
router.use("/typeAnnonce",TypeAnnonce)

export default router;
