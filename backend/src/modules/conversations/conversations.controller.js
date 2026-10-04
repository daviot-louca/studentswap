import {
  getUserConversations,
  getConversationById,
  getConversationMessages,
  createConversation,
} from "./conversations.service.js";

export const allConversations = async (req, res, next) => {
  try {
    const conversations = await getUserConversations(req.user.id);

    return res.status(200).json({
      success: true,
      data: conversations,
    });
  } catch (error) {
    next(error);
  }
};

export const conversation = async (req, res, next) => {
  try {
    const result = await getConversationById(req.params.id, req.user.id);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const conversationMessages = async (req, res, next) => {
  try {
    const result = await getConversationMessages(
      req.params.id,
      req.user.id,
      req.query.page,
      req.query.limit,
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const createNewConversation = async (req, res, next) => {
  try {
    const { participantId } = req.body;

    if (!participantId) {
      return res.status(400).json({
        success: false,
        error: "participantId est requis.",
      });
    }

    const result = await createConversation(req.user.id, participantId);

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
