import { ConversationParticipant } from "../models/index.js";
import { getIO, userRoom } from "./io.js";

/*
 * Diffuse un nouveau message : aux sockets qui ont ouvert la
 * conversation, et à la room personnelle de chaque participant
 * (pastilles et liste des conversations à jour sur les autres pages).
 * Socket.IO n'envoie qu'une fois à un socket présent dans plusieurs rooms.
 */
export const emitNewMessage = async (conversationId, payload) => {
  const io = getIO();

  if (!io || !conversationId) {
    return;
  }

  try {
    const participants = await ConversationParticipant.findAll({
      where: { Id_conversations: conversationId },
      attributes: ["Id_users"],
      raw: true,
    });

    io.to([
      `conversation:${conversationId}`,
      ...participants.map((participant) => userRoom(participant.Id_users)),
    ]).emit("new_message", payload);
  } catch (error) {
    console.error("Erreur émission new_message :", error?.message || error);
  }
};
