// Instance Socket.IO partagée, pour émettre depuis les services HTTP
let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const getIO = () => ioInstance;

// Room personnelle : chaque socket d'un utilisateur la rejoint à la connexion
export const userRoom = (userId) => `user:${userId}`;

/*
 * Envoie un événement en temps réel à des utilisateurs (tous leurs
 * onglets et appareils). Une erreur d'émission ne doit jamais faire
 * échouer l'action HTTP qui l'a déclenchée.
 */
export const emitToUsers = (userIds, event, payload) => {
  const rooms = [...new Set(userIds.filter(Boolean).map(String))].map(userRoom);

  if (!ioInstance || rooms.length === 0) {
    return;
  }

  try {
    ioInstance.to(rooms).emit(event, payload);
  } catch (error) {
    console.error(`Erreur émission ${event} :`, error?.message || error);
  }
};
