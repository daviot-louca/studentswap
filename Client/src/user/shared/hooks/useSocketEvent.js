import { useEffect, useRef } from "react";

import { getSocket } from "../lib/socket";

/*
 * Écoute un événement Socket.IO tant que le composant est affiché.
 * Le handler le plus récent est toujours appelé, sans réabonnement
 * à chaque rendu. Visiteur sans compte : aucun socket, rien n'est écouté
 * (enabled permet de s'abonner dès la connexion, sans recharger).
 */
export function useSocketEvent(event, handler, enabled = true) {
  const handlerRef = useRef(handler);

  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const socket = enabled ? getSocket() : null;

    if (!socket) {
      return undefined;
    }

    const listener = (payload) => handlerRef.current?.(payload);

    socket.on(event, listener);

    return () => {
      socket.off(event, listener);
    };
  }, [event, enabled]);
}
