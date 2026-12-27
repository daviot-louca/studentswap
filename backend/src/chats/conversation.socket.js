import {
  ConversationParticipant,
  Messages,
} from "../models/index.js";

import User from "../models/User.js";
import { notifyUsers } from "../modules/aboutUsers/notifications/notifications.service.js";
import { emitNewMessage } from "./messageEvents.js";
import { getBlockedUserIds } from "../modules/aboutUsers/blocages/blocages.service.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_CONTENT_LENGTH = 5000;
const MAX_PHOTO_URL_LENGTH = 2048;

// Nom de fichier généré par Multer : <timestamp>-<aléatoire>.<extension>
const MESSAGE_PHOTO_PATH_REGEX =
  /^\/uploads\/messages\/\d+-\d+(\.[a-z0-9]{1,5})?$/;

const RATE_WINDOW_MS = 10_000;
const MAX_EVENTS_PER_WINDOW = 40;
const MAX_MESSAGES_PER_WINDOW = 20;

const MAX_CONVERSATION_PARTICIPANTS = 100;

const isValidUuid = (value) => {
  return typeof value === "string" && UUID_REGEX.test(value);
};

const isValidPhotoUrl = (value) => {
  if (value === null || value === undefined || value === "") {
    return true;
  }

  if (typeof value !== "string" || value.length > MAX_PHOTO_URL_LENGTH) {
    return false;
  }

  /*
   * Seules les photos envoyées via POST /api/messages/photo sont
   * acceptées : la route renvoie un chemin relatif. Une URL externe
   * permettrait d'afficher n'importe quelle image (pixel de suivi...).
   */
  return MESSAGE_PHOTO_PATH_REGEX.test(value.trim());
};

const isValidContent = (value) => {
  return typeof value === "string" && value.length <= MAX_CONTENT_LENGTH;
};

const conversationSocket = (io, socket) => {
  let eventCount = 0;
  let messageCount = 0;

  let windowStartedAt = Date.now();

  let disconnectedForAbuse = false;

  const checkRateLimit = (isMessage = false) => {
    const now = Date.now();

    if (now - windowStartedAt >= RATE_WINDOW_MS) {
      windowStartedAt = now;
      eventCount = 0;
      messageCount = 0;
    }

    eventCount += 1;

    if (isMessage) {
      messageCount += 1;
    }

    if (
      eventCount > MAX_EVENTS_PER_WINDOW ||
      messageCount > MAX_MESSAGES_PER_WINDOW
    ) {
      if (!disconnectedForAbuse) {
        disconnectedForAbuse = true;

        socket.emit("chat_error", {
          message: "Trop de requêtes. Connexion interrompue.",
        });

        socket.disconnect(true);
      }

      return false;
    }

    return true;
  };

  const verifyActiveUser = async (userId) => {
    if (!isValidUuid(userId)) {
      return null;
    }

    const user = await User.findByPk(userId, {
      attributes: ["Id_users", "status"],
    });

    if (!user || user.status !== "active") {
      return null;
    }

    return user;
  };

  const verifyParticipant = async (conversationId, userId) => {
    if (!isValidUuid(conversationId) || !isValidUuid(userId)) {
      return null;
    }

    return ConversationParticipant.findOne({
      where: {
        Id_conversations: conversationId,
        Id_users: userId,
      },

      attributes: ["Id_conversations", "Id_users"],
    });
  };

  socket.on("join_conversation", async (conversationId) => {
    if (!checkRateLimit()) {
      return;
    }

    try {
      const userId = socket.user?.id;

      if (!userId || !isValidUuid(conversationId)) {
        return socket.emit("chat_error", {
          message: "Conversation invalide.",
        });
      }

      const activeUser = await verifyActiveUser(userId);

      if (!activeUser) {
        socket.disconnect(true);

        return;
      }

      const participant = await verifyParticipant(conversationId, userId);

      if (!participant) {
        return socket.emit("chat_error", {
          message: "Vous ne participez pas à cette conversation.",
        });
      }

      socket.join(`conversation:${conversationId}`);

      return socket.emit("joined_conversation", {
        conversationId,
      });
    } catch (error) {
      console.error("Erreur join_conversation :", error?.message || error);

      return socket.emit("chat_error", {
        message: "Impossible de rejoindre la conversation.",
      });
    }
  });

  socket.on("send_message", async (payload) => {
    if (!checkRateLimit(true)) {
      return;
    }

    try {
      const userId = socket.user?.id;

      if (!userId) {
        return socket.emit("chat_error", {
          message: "Authentification requise.",
        });
      }

      const activeUser = await verifyActiveUser(userId);

      if (!activeUser) {
        socket.emit("chat_error", {
          message: "Votre compte n'est plus actif.",
        });

        socket.disconnect(true);

        return;
      }

      if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
        return socket.emit("chat_error", {
          message: "Données du message invalides.",
        });
      }

      const { conversationId, contenu, photo_url } = payload;

      if (!isValidUuid(conversationId)) {
        return socket.emit("chat_error", {
          message: "Conversation invalide.",
        });
      }

      if (!isValidContent(contenu)) {
        return socket.emit("chat_error", {
          message: "Le contenu du message est invalide ou trop long.",
        });
      }

      if (!isValidPhotoUrl(photo_url)) {
        return socket.emit("chat_error", {
          message: "URL de photo invalide.",
        });
      }

      const trimmedContent = typeof contenu === "string" ? contenu.trim() : "";

      const trimmedPhotoUrl =
        typeof photo_url === "string" && photo_url.trim()
          ? photo_url.trim()
          : null;

      if (!trimmedContent && !trimmedPhotoUrl) {
        return socket.emit("chat_error", {
          message: "Le message doit contenir du texte ou une photo.",
        });
      }

      const participant = await verifyParticipant(conversationId, userId);

      if (!participant) {
        return socket.emit("chat_error", {
          message: "Vous ne participez pas à cette conversation.",
        });
      }

      const blockedIds = await getBlockedUserIds(userId);

      if (
        blockedIds.length > 0 &&
        (await ConversationParticipant.count({
          where: { Id_conversations: conversationId, Id_users: blockedIds },
        })) > 0
      ) {
        return socket.emit("chat_error", {
          message: "Vous ne pouvez plus écrire à cette personne.",
        });
      }

      /*
       * Création du message.
       */
      const message = await Messages.create({
        Id_conversations: conversationId,

        Id_users: userId,

        contenu: trimmedContent,

        photo_url: trimmedPhotoUrl,

        lu: false,

        created_at: new Date(),

        updated_at: new Date(),
      });

      /*
       * Récupération du message avec
       * les informations de son auteur.
       */
      const messageWithUser = await Messages.findByPk(message.Id_messages, {
        include: [
          {
            association: "user",

            attributes: ["Id_users", "pseudo", "prenom", "nom"],
          },
        ],
      });

      if (!messageWithUser) {
        return socket.emit("chat_error", {
          message: "Impossible de récupérer le message créé.",
        });
      }

      const resultPayload = {
        message: messageWithUser,

        senderId: userId,

        conversationId,
      };

      /*
       * Envoie le message en temps réel
       * aux utilisateurs présents dans la conversation.
       */
      await emitNewMessage(conversationId, resultPayload);

      /*
       * Récupération des participants.
       */
      const participants = await ConversationParticipant.findAll({
        where: {
          Id_conversations: conversationId,
        },

        attributes: ["Id_users"],

        limit: MAX_CONVERSATION_PARTICIPANTS,
      });

      /*
       * Tous les participants sauf
       * l'expéditeur.
       */
      const otherParticipantIds = participants
        .map((participant) => participant.Id_users)
        .filter(
          (participantId) =>
            participantId !== userId && isValidUuid(participantId),
        );

      /*
       * Création des notifications
       * pour les autres participants.
       */
      if (otherParticipantIds.length > 0) {
        try {
          const senderName =
            messageWithUser.user?.pseudo ||
            [messageWithUser.user?.prenom, messageWithUser.user?.nom]
              .filter(Boolean)
              .join(" ") ||
            "Un utilisateur";

          await notifyUsers(otherParticipantIds, {
            type: "message",
            contenu: `${senderName} vous a envoyé un nouveau message.`,
          });
        } catch (notificationError) {
          /*
           * Une erreur de notification ne doit
           * jamais empêcher l'envoi du message.
           */
          console.error(
            "Erreur création notification message :",
            notificationError?.message || notificationError,
          );
        }
      }
    } catch (error) {
      console.error("Erreur send_message :", error?.message || error);

      return socket.emit("chat_error", {
        message: "Impossible d'envoyer le message.",
      });
    }
  });

  socket.on("leave_conversation", (conversationId) => {
    if (!checkRateLimit()) {
      return;
    }

    if (!isValidUuid(conversationId)) {
      return socket.emit("chat_error", {
        message: "Conversation invalide.",
      });
    }

    socket.leave(`conversation:${conversationId}`);

    return socket.emit("left_conversation", {
      conversationId,
    });
  });
};

export default conversationSocket;
