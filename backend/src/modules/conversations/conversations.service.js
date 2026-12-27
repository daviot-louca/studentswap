import {
  Conversation,
  ConversationParticipant,
  Messages,
  User,
  UserPhoto,
} from "../../models/index.js";

import { Op } from "sequelize";

import { trackEvent } from "../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../analytics/analytics.events.js";
import {
  assertNotBlocked,
  getBlockedUserIds,
} from "../aboutUsers/blocages/blocages.service.js";
export const getUserConversations = async (userId) => {
  const participations = await ConversationParticipant.findAll({
    where: {
      Id_users: userId,
    },

    include: [
      {
        association: "conversation",

        include: [
          {
            association: "participants",

            include: [
              {
                association: "user",

                attributes: ["Id_users", "pseudo", "prenom", "nom"],

                include: [
                  {
                    model: UserPhoto,
                    as: "photos",
                    attributes: ["photo"],
                    required: false,
                  },
                ],
              },
            ],
          },

          {
            association: "messages",

            separate: true,

            limit: 1,

            order: [["created_at", "DESC"]],

            include: [
              {
                association: "user",

                attributes: ["Id_users", "pseudo", "prenom", "nom"],

                include: [
                  {
                    model: UserPhoto,
                    as: "photos",
                    attributes: ["photo"],
                    required: false,
                  },
                ],
              },

              {
                association: "proposition",

                required: false,

                include: [
                  {
                    association: "article",
                    required: false,
                  },

                  {
                    association: "articlePropose",
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],

    order: [["created_at", "DESC"]],
  });

  // Conversations avec un membre bloqué : masquées, pas supprimées
  const blockedIds = new Set(await getBlockedUserIds(userId));

  const conversations = participations
    .map((participation) => participation.conversation)
    .filter(
      (conversation) =>
        conversation &&
        !conversation.participants?.some((item) => blockedIds.has(item.Id_users)),
    );

  if (conversations.length === 0) {
    return [];
  }

  const conversationIds = conversations.map(
    (conversation) => conversation.Id_conversations,
  );

  const unreadMessages = await Messages.findAll({
    attributes: ["Id_conversations"],

    where: {
      Id_conversations: {
        [Op.in]: conversationIds,
      },

      Id_users: {
        [Op.ne]: userId,
      },

      lu: false,
    },

    raw: true,
  });

  const unreadByConversation = unreadMessages.reduce((acc, message) => {
    acc[message.Id_conversations] = (acc[message.Id_conversations] || 0) + 1;

    return acc;
  }, {});

  for (const conversation of conversations) {
    conversation.setDataValue(
      "unreadCount",
      unreadByConversation[conversation.Id_conversations] || 0,
    );
  }

  return conversations;
};

export const getConversationById = async (conversationId, userId) => {
  const participation = await ConversationParticipant.findOne({
    where: {
      Id_conversations: conversationId,
      Id_users: userId,
    },
  });

  if (!participation) {
    const error = new Error("Vous ne participez pas à cette conversation.");

    error.statusCode = 403;

    throw error;
  }

  const conversation = await Conversation.findByPk(conversationId, {
    include: [
      {
        association: "participants",

        include: [
          {
            association: "user",

            attributes: ["Id_users", "pseudo", "prenom", "nom"],

            include: [
              {
                model: UserPhoto,
                as: "photos",
                attributes: ["photo"],
                required: false,
              },
            ],
          },
        ],
      },
    ],
  });

  if (!conversation) {
    const error = new Error("Conversation introuvable.");

    error.statusCode = 404;

    throw error;
  }

  conversation.setDataValue("currentUser", {
    Id_users: userId,
  });

  return conversation;
};

export const getConversationMessages = async (
  conversationId,
  userId,
  page = 1,
  limit = 50,
) => {
  const participation = await ConversationParticipant.findOne({
    where: {
      Id_conversations: conversationId,
      Id_users: userId,
    },
  });

  if (!participation) {
    const error = new Error("Vous ne participez pas à cette conversation.");

    error.statusCode = 403;

    throw error;
  }

  await Messages.update(
    {
      lu: true,
    },

    {
      where: {
        Id_conversations: conversationId,

        Id_users: {
          [Op.ne]: userId,
        },

        lu: false,
      },
    },
  );

  const pageNumber = Math.max(Number(page) || 1, 1);

  const limitNumber = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const offset = (pageNumber - 1) * limitNumber;

  const result = await Messages.findAndCountAll({
    where: {
      Id_conversations: conversationId,
    },

    include: [
      {
        association: "user",

        attributes: ["Id_users", "pseudo", "prenom", "nom"],
      },

      {
        association: "proposition",

        required: false,

        include: [
          {
            association: "article",

            required: false,

            include: [
              {
                association: "photos",
                required: false,
              },
            ],
          },

          {
            association: "articlePropose",

            required: false,

            include: [
              {
                association: "photos",
                required: false,
              },
            ],
          },

          {
            association: "user",

            required: false,

            attributes: ["Id_users", "pseudo", "prenom", "nom"],
          },
        ],
      },
    ],

    order: [["created_at", "ASC"]],

    limit: limitNumber,

    offset,
  });

  return {
    data: result.rows,

    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total: result.count,
      totalPages: Math.ceil(result.count / limitNumber),
    },
  };
};

export const createConversation = async (userId, participantId) => {
  if (userId === participantId) {
    const error = new Error(
      "Vous ne pouvez pas créer une conversation avec vous-même.",
    );

    error.statusCode = 400;

    throw error;
  }

  const participant = await User.findByPk(participantId, {
    attributes: ["Id_users"],
  });

  if (!participant) {
    const error = new Error("Utilisateur introuvable.");

    error.statusCode = 404;

    throw error;
  }

  await assertNotBlocked(userId, participantId);

  const existingParticipation = await ConversationParticipant.findAll({
    where: {
      Id_users: {
        [Op.in]: [userId, participantId],
      },
    },

    attributes: ["Id_conversations", "Id_users"],
  });

  const conversations = {};

  for (const participation of existingParticipation) {
    const conversationId = participation.Id_conversations;

    if (!conversations[conversationId]) {
      conversations[conversationId] = [];
    }

    conversations[conversationId].push(participation.Id_users);
  }

  for (const conversationId of Object.keys(conversations)) {
    const users = conversations[conversationId];

    if (
      users.length === 2 &&
      users.includes(userId) &&
      users.includes(participantId)
    ) {
      return getConversationById(conversationId, userId);
    }
  }

  const conversation = await Conversation.create({});

  await ConversationParticipant.bulkCreate([
    {
      Id_conversations: conversation.Id_conversations,

      Id_users: userId,
    },

    {
      Id_conversations: conversation.Id_conversations,

      Id_users: participantId,
    },
  ]);

  try {
    await trackEvent({
      event: ANALYTICS_EVENTS.CONVERSATION_CREATED,

      userId,

      metadata: {
        Id_conversations: conversation.Id_conversations,

        participantId,
      },
    });
  } catch (error) {
    console.error("Erreur analytics CONVERSATION_CREATED :", error.message);
  }

  return getConversationById(conversation.Id_conversations, userId);
};
