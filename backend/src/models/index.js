import Region from "./Region.js";
import Ville from "./Ville.js";
import User from "./User.js";
import UserPhoto from "./UserPhoto.js";
import Category from "./Category.js";
import SubCategory from "./SubCategory.js";
import EtatArticle from "./EtatArticle.js";
import Article from "./Article.js";
import Tag from "./Tag.js";
import Favorite from "./Favorite.js";
import ArticlesVus from "./ArticlesVus.js";
import Conversation from "./Conversation.js";
import ConversationParticipant from "./ConversationParticipant.js";
import Notification from "./Notification.js";
import Notation from "./Notation.js";
import Abonnement from "./Abonnement.js";
import UserPushSubscription from "./UserPushSubscription.js";
import Blocage from "./Blocage.js";
import BadgeUtilisateur from "./BadgeUtilisateur.js";
import DeviceToken from "./DeviceToken.js";
import Report from "./Report.js";
import ArticlePhoto from "./ArticlePhoto.js";
import PropositionTroc from "./PropositionTroc.js";
import Role from "./Role.js";
import Messages from "./Messages.js";
import PointSwap from "./PointSwap.js";
import RendezVous from "./RendezVous.js";
import TypeAnnonceModel from "./TypeAnnonce.js";
import SouhaitEchangeModel from "./SouhaitEchange.js";

import sequelize from "../config/database.js";

// Modèles utilisant une factory
const TypeAnnonce = TypeAnnonceModel(sequelize);
const SouhaitEchange = SouhaitEchangeModel(sequelize);

/* =========================================================
   REGION <=> VILLE
========================================================= */

Region.hasMany(Ville, {
  foreignKey: "Id_regions",
  as: "villes",
});

Ville.belongsTo(Region, {
  foreignKey: "Id_regions",
  as: "region",
});

/* =========================================================
   VILLE <=> USER
========================================================= */

Ville.hasMany(User, {
  foreignKey: "Id_villes",
  as: "users",
});

User.belongsTo(Ville, {
  foreignKey: "Id_villes",
  as: "ville",
});

/* =========================================================
   USER <=> USER PHOTOS
========================================================= */

User.hasMany(UserPhoto, {
  foreignKey: "Id_users",
  as: "photos",
});

UserPhoto.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   CATEGORY <=> SUBCATEGORY
========================================================= */

Category.hasMany(SubCategory, {
  foreignKey: "Id_categories",
  as: "subCategories",
});

SubCategory.belongsTo(Category, {
  foreignKey: "Id_categories",
  as: "category",
});

/* =========================================================
   SUBCATEGORY <=> TAG
========================================================= */

SubCategory.hasMany(Tag, {
  foreignKey: "Id_subCategories",
  as: "tags",
});

Tag.belongsTo(SubCategory, {
  foreignKey: "Id_subCategories",
  as: "subCategory",
});

/* =========================================================
   USER <=> ARTICLE
========================================================= */

User.hasMany(Article, {
  foreignKey: "Id_users",
  as: "articles",
});

Article.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   SUBCATEGORY <=> ARTICLE
========================================================= */

SubCategory.hasMany(Article, {
  foreignKey: "Id_subCategories",
  as: "articles",
});

Article.belongsTo(SubCategory, {
  foreignKey: "Id_subCategories",
  as: "subCategory",
});

/* =========================================================
   ETAT ARTICLE <=> ARTICLE
========================================================= */

EtatArticle.hasMany(Article, {
  foreignKey: "Id_etatArticle",
  as: "articles",
});

Article.belongsTo(EtatArticle, {
  foreignKey: "Id_etatArticle",
  as: "etat",
});

/* =========================================================
   TYPE ANNONCE <=> ARTICLE
========================================================= */

Article.belongsTo(TypeAnnonce, {
  foreignKey: "Id_typeAnnonce",
  as: "typeAnnonce",
});

TypeAnnonce.hasMany(Article, {
  foreignKey: "Id_typeAnnonce",
  as: "articles",
});

/* =========================================================
   ARTICLE <=> ARTICLE PHOTOS
========================================================= */

Article.hasMany(ArticlePhoto, {
  foreignKey: "Id_articles",
  as: "photos",
});

ArticlePhoto.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

/* =========================================================
   USER <=> FAVORITES <=> ARTICLE
========================================================= */

User.hasMany(Favorite, {
  foreignKey: "Id_users",
  as: "favorites",
});

Favorite.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

Article.hasMany(Favorite, {
  foreignKey: "Id_articles",
  as: "favorites",
});

Favorite.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

/* =========================================================
   USER <=> ARTICLES VUS <=> ARTICLE
========================================================= */

User.hasMany(ArticlesVus, {
  foreignKey: "Id_users",
  as: "articlesVus",
});

ArticlesVus.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

Article.hasMany(ArticlesVus, {
  foreignKey: "Id_articles",
  as: "articlesVus",
});

ArticlesVus.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

/* =========================================================
   CONVERSATIONS
========================================================= */

Conversation.hasMany(ConversationParticipant, {
  foreignKey: "Id_conversations",
  as: "participants",
});

ConversationParticipant.belongsTo(Conversation, {
  foreignKey: "Id_conversations",
  as: "conversation",
});

User.hasMany(ConversationParticipant, {
  foreignKey: "Id_users",
  as: "conversationParticipations",
});

ConversationParticipant.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   NOTIFICATIONS
========================================================= */

User.hasMany(Notification, {
  foreignKey: "Id_users",
  as: "notifications",
});

Notification.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   USER <=> PUSH SUBSCRIPTIONS
========================================================= */

User.hasMany(UserPushSubscription, {
  foreignKey: "Id_users",
  as: "pushSubscriptions",
  onDelete: "CASCADE",
});

UserPushSubscription.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   ABONNEMENTS
========================================================= */

User.hasMany(Abonnement, {
  foreignKey: "Id_user_abonne",
  as: "abonnements",
});

Abonnement.belongsTo(User, {
  foreignKey: "Id_user_abonne",
  as: "abonne",
});

User.hasMany(Abonnement, {
  foreignKey: "Id_user_suivi",
  as: "abonnes",
});

Abonnement.belongsTo(User, {
  foreignKey: "Id_user_suivi",
  as: "suivi",
});

/* =========================================================
   NOTATIONS
========================================================= */

User.hasMany(Notation, {
  foreignKey: "Id_users",
  as: "notations",
});

Notation.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

User.hasMany(Notation, {
  foreignKey: "Id_user_notateur",
  as: "notationsDonnees",
});

Notation.belongsTo(User, {
  foreignKey: "Id_user_notateur",
  as: "notateur",
});

PropositionTroc.hasMany(Notation, {
  foreignKey: "Id_propositions_troc",
  as: "notations",
});

Notation.belongsTo(PropositionTroc, {
  foreignKey: "Id_propositions_troc",
  as: "proposition",
});

/* =========================================================
   REPORTS / SIGNALEMENTS
========================================================= */

// Utilisateur qui crée le signalement
User.hasMany(Report, {
  foreignKey: "Id_users",
  as: "reports",
});

Report.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

// Utilisateur qui est signalé
User.hasMany(Report, {
  foreignKey: "Id_user_signale",
  as: "reportsReceived",
});

Report.belongsTo(User, {
  foreignKey: "Id_user_signale",
  as: "reportedUser",
});

// Article signalé
Article.hasMany(Report, {
  foreignKey: "Id_articles",
  as: "reports",
});

Report.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

/* =========================================================
   PROPOSITIONS DE TROC
========================================================= */

// Utilisateur qui crée la proposition
User.hasMany(PropositionTroc, {
  foreignKey: "Id_users",
  as: "propositionsTroc",
});

PropositionTroc.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

// Article concerné par la proposition
Article.hasMany(PropositionTroc, {
  foreignKey: "Id_articles",
  as: "propositionsTroc",
});

PropositionTroc.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

// Article proposé en échange
Article.hasMany(PropositionTroc, {
  foreignKey: "Id_article_propose",
  as: "propositionsTrocProposees",
});

PropositionTroc.belongsTo(Article, {
  foreignKey: "Id_article_propose",
  as: "articlePropose",
});

/* =========================================================
   ROLES
========================================================= */

Role.hasMany(User, {
  foreignKey: "Id_roles",
  as: "users",
});

User.belongsTo(Role, {
  foreignKey: "Id_roles",
  as: "role",
});

/* =========================================================
   MESSAGES
========================================================= */

Conversation.hasMany(Messages, {
  foreignKey: "Id_conversations",
  as: "messages",
});

Messages.belongsTo(Conversation, {
  foreignKey: "Id_conversations",
  as: "conversation",
});

User.hasMany(Messages, {
  foreignKey: "Id_users",
  as: "messages",
});

Messages.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

Messages.belongsTo(PropositionTroc, {
  foreignKey: "Id_propositions_troc",
  as: "proposition",
});

PropositionTroc.hasMany(Messages, {
  foreignKey: "Id_propositions_troc",
  as: "messages",
});

/* =========================================================
   SOUHAITS D'ÉCHANGE
========================================================= */

Article.hasMany(SouhaitEchange, {
  foreignKey: "Id_articles",
  as: "souhaitsEchange",
  onDelete: "CASCADE",
});

SouhaitEchange.belongsTo(Article, {
  foreignKey: "Id_articles",
  as: "article",
});

/* =========================================================
   POINTS SWAP <=> RENDEZ-VOUS
========================================================= */

Ville.hasMany(PointSwap, {
  foreignKey: "Id_villes",
  as: "pointsSwap",
});

PointSwap.belongsTo(Ville, {
  foreignKey: "Id_villes",
  as: "ville",
});

PointSwap.hasMany(RendezVous, {
  foreignKey: "Id_points_swap",
  as: "rendezVous",
});

RendezVous.belongsTo(PointSwap, {
  foreignKey: "Id_points_swap",
  as: "pointSwap",
});

PropositionTroc.hasMany(RendezVous, {
  foreignKey: "Id_propositions_troc",
  as: "rendezVous",
  onDelete: "CASCADE",
});

RendezVous.belongsTo(PropositionTroc, {
  foreignKey: "Id_propositions_troc",
  as: "proposition",
});

/* =========================================================
   BLOCAGES ET APPAREILS iOS
========================================================= */

Blocage.belongsTo(User, {
  foreignKey: "Id_user_bloque",
  as: "bloque",
});

DeviceToken.belongsTo(User, {
  foreignKey: "Id_users",
  as: "user",
});

/* =========================================================
   EXPORTS
========================================================= */

export {
  Region,
  Ville,
  User,
  UserPhoto,
  Category,
  SubCategory,
  EtatArticle,
  Article,
  Tag,
  Messages,
  Favorite,
  ArticlesVus,
  Conversation,
  ConversationParticipant,
  Notification,
  Notation,
  Abonnement,
  UserPushSubscription,
  Blocage,
  BadgeUtilisateur,
  DeviceToken,
  Report,
  ArticlePhoto,
  PropositionTroc,
  Role,
  TypeAnnonce,
  SouhaitEchange,
  PointSwap,
  RendezVous,
};