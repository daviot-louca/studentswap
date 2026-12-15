import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import {
  getConversation,
  getConversationMessages,
} from "../api/conversations.api";

import {
  confirmReception,
  updateProposal,
} from "../../proposals/api/proposals.api";

import ConversationHeader from "../components/ConversationHeader";
import UserReportModal from "../components/UserReportModal";
import MessageList from "../components/MessageList";
import MessageBubble from "../components/MessageBubble";
import MessageInput from "../components/MessageInput";
import ProposalsMessage from "../../proposals/pages/ProposalsMessage";
import ReceptionCheckMessage from "../../proposals/components/ReceptionCheckMessage";

import { getSocket } from "../../../shared/lib/socket";
import { useSocketEvent } from "../../../shared/hooks/useSocketEvent";
import client from "../../../shared/lib/api";
import { compressImage } from "../../../shared/lib/compressImage";
import { reportUser } from "../../profile/api/profile.api";
import { getConversationUser } from "../utils/conversations.utils";

// Les messages arrivent sous plusieurs formes selon la réponse de l'API
function extractMessages(messagesData) {
  if (Array.isArray(messagesData)) {
    return messagesData;
  }

  if (Array.isArray(messagesData?.data)) {
    return messagesData.data;
  }

  if (Array.isArray(messagesData?.messages)) {
    return messagesData.messages;
  }

  if (Array.isArray(messagesData?.data?.messages)) {
    return messagesData.data.messages;
  }

  return [];
}

function Conversation() {
  const { id } = useParams();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [updatingProposalId, setUpdatingProposalId] = useState(null);
  const [error, setError] = useState("");
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Zone des messages : on la garde collée au dernier message
  const shellRef = useRef(null);
  const scrollRef = useRef(null);
  const stickToBottomRef = useRef(true);
  const [reportState, setReportState] = useState({
    isSubmitting: false,
    error: "",
    success: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadConversation() {
      if (!id) {
        setError("Conversation introuvable.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError("");

        const [conversationData, messagesData] =
          await Promise.all([
            getConversation(id),
            getConversationMessages(id),
          ]);

        if (cancelled) {
          return;
        }

        setConversation(conversationData);

        const loadedMessages = extractMessages(messagesData);

        console.log(
          "📨 Messages chargés depuis l'API :",
          loadedMessages,
        );

        loadedMessages.forEach((message) => {
          console.log(
            "🖼️ Photo du message chargé :",
            {
              id: message?.Id_messages,
              photo_url: message?.photo_url,
              contenu: message?.contenu,
            },
          );
        });

        setMessages(loadedMessages);
      } catch (requestError) {
        if (cancelled) {
          return;
        }

        console.error(
          "❌ Erreur récupération conversation :",
          requestError,
        );

        console.error(
          "❌ Réponse serveur conversation :",
          requestError.response?.data,
        );

        setError(
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible de récupérer cette conversation.",
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    const socket = getSocket();

    console.log(
      "🧩 Conversation socket effect :",
      {
        conversationId: id,
        socketId: socket?.id,
        connected: socket?.connected,
      },
    );

    if (!socket || !id) {
      return undefined;
    }

    const handleNewMessage = (payload) => {
      console.log(
        "📨 new_message reçu dans Conversation.jsx :",
        payload,
      );

      const message =
        payload?.message ?? payload;

      if (!message) {
        return;
      }

      console.log(
        "🖼️ Nouveau message reçu :",
        {
          id: message?.Id_messages,
          contenu: message?.contenu,
          photo_url: message?.photo_url,
          payload,
        },
      );

      const messageConversationId =
        payload?.conversationId ??
        message?.Id_conversations ??
        message?.conversationId ??
        message?.conversation?.Id_conversations;

      if (
        !messageConversationId ||
        String(messageConversationId) !== String(id)
      ) {
        console.log(
          "⚠️ Message ignoré : mauvaise conversation",
          {
            messageConversationId,
            currentConversationId: id,
          },
        );

        return;
      }

      client
        .get(`/conversations/${id}/messages?limit=1`)
        .catch(() => { });

      setMessages((currentMessages) => {
        const messageId =
          message?.Id_messages;

        if (
          messageId &&
          currentMessages.some(
            (currentMessage) =>
              String(
                currentMessage?.Id_messages,
              ) === String(messageId),
          )
        ) {
          console.log(
            "⚠️ Message déjà présent :",
            messageId,
          );

          return currentMessages;
        }

        return [
          ...currentMessages,
          message,
        ];
      });
    };

    const handleChatError = (payload) => {
      console.error(
        "❌ chat_error dans Conversation.jsx :",
        payload,
      );

      const message = payload?.message;

      if (message) {
        setError(message);
      }
    };

    const joinConversation = () => {
      console.log(
        "📥 Envoi join_conversation :",
        id,
      );

      socket.emit(
        "join_conversation",
        id,
      );
    };

    socket.on(
      "new_message",
      handleNewMessage,
    );

    socket.on(
      "chat_error",
      handleChatError,
    );

    if (socket.connected) {
      console.log(
        "🚀 Socket déjà connecté, join immédiat",
      );

      joinConversation();
    } else {
      console.log(
        "⏳ Socket pas encore connecté, attente du connect",
      );

      socket.once(
        "connect",
        joinConversation,
      );
    }

    return () => {
      socket.off(
        "new_message",
        handleNewMessage,
      );

      socket.off(
        "chat_error",
        handleChatError,
      );

      socket.off(
        "connect",
        joinConversation,
      );

      if (socket.connected) {
        console.log(
          "📤 Envoi leave_conversation :",
          id,
        );

        socket.emit(
          "leave_conversation",
          id,
        );
      }
    };
  }, [id]);

  /*
   * Proposition de cette conversation modifiée par l'autre personne
   * (acceptée, réception confirmée...) : on recharge les messages pour
   * afficher son nouvel état sans rafraîchir la page.
   */
  useSocketEvent("proposition:updated", async (payload) => {
    const propositionId = payload?.propositionId;

    const isInConversation = messages.some(
      (message) =>
        String(message?.proposition?.Id_propositions_troc) ===
        String(propositionId),
    );

    if (!id || !propositionId || !isInConversation) {
      return;
    }

    try {
      const messagesData = await getConversationMessages(id);

      setMessages(extractMessages(messagesData));
    } catch (requestError) {
      console.error(
        "Erreur rechargement des messages :",
        requestError,
      );
    }
  });

  const currentUser =
    conversation?.currentUser ??
    conversation?.me ??
    null;

  const currentUserId =
    currentUser?.Id_users ??
    currentUser?.id ??
    currentUser?.Id_user ??
    null;

  const otherUser = getConversationUser(conversation);
  const otherUserId =
    otherUser?.Id_users ??
    otherUser?.id ??
    otherUser?.Id_user ??
    null;

  const handleReportUser = async ({ motif, description }) => {
    if (!otherUserId || reportState.isSubmitting) return;

    try {
      setReportState({ isSubmitting: true, error: "", success: "" });
      await reportUser({
        userId: otherUserId,
        motif,
        description,
      });
      setReportState({
        isSubmitting: false,
        error: "",
        success: "Signalement envoyé.",
      });

      window.setTimeout(() => {
        setIsReportOpen(false);
        setReportState({ isSubmitting: false, error: "", success: "" });
      }, 800);
    } catch (requestError) {
      setReportState({
        isSubmitting: false,
        error:
          requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "Impossible d'envoyer le signalement.",
        success: "",
      });
    }
  };

  const handleSendMessage = async ({
    contenu = "",
    photo = null,
  }) => {
    // Son propre message : toujours visible
    stickToBottomRef.current = true;

    console.log(
      "========================================",
    );

    console.log(
      "✉️ handleSendMessage appelé",
    );

    console.log(
      "📝 Contenu :",
      contenu,
    );

    console.log(
      "📷 Photo :",
      photo,
    );

    console.log(
      "📷 Informations photo :",
      photo
        ? {
          name: photo.name,
          type: photo.type,
          size: photo.size,
          sizeMB: (
            photo.size /
            1024 /
            1024
          ).toFixed(2),
          lastModified:
            photo.lastModified,
        }
        : null,
    );

    console.log(
      "🆔 Conversation ID :",
      id,
    );

    console.log(
      "⏳ isSending :",
      isSending,
    );

    console.log(
      "========================================",
    );

    const trimmedContent =
      contenu?.trim() || "";

    const socket = getSocket();

    console.log(
      "📡 Socket récupéré :",
      {
        socketId: socket?.id,
        connected: socket?.connected,
      },
    );

    if (!socket) {
      console.error(
        "❌ Aucun socket disponible.",
      );

      setError(
        "Connexion temps réel indisponible.",
      );

      return false;
    }

    setIsSending(true);
    setError("");

    try {
      let photoUrl = null;

      if (photo) {
        console.log(
          "========================================",
        );

        console.log(
          "📷 DÉBUT UPLOAD PHOTO",
        );

        console.log(
          "📷 Nom :",
          photo.name,
        );

        console.log(
          "📷 Type :",
          photo.type,
        );

        console.log(
          "📷 Taille :",
          photo.size,
          "octets",
        );

        const formData = new FormData();

        // Photo de téléphone trop lourde pour le serveur : on la réduit
        formData.append(
          "photo",
          await compressImage(photo),
        );

        console.log(
          "📦 FormData créé",
        );

        console.log(
          "📦 Vérification FormData :",
        );

        for (const [
          key,
          value,
        ] of formData.entries()) {
          console.log(
            "➡️ FormData field :",
            {
              key,
              value:
                value instanceof File
                  ? {
                    name: value.name,
                    type: value.type,
                    size: value.size,
                  }
                  : value,
            },
          );
        }

        console.log(
          "🌐 URL upload :",
          `${import.meta.env.VITE_API_URL ||
          "http://localhost:3000"
          }/api/messages/photo`,
        );

        console.log(
          "📤 Envoi POST /messages/photo...",
        );

        const response =
          await client.post(
            "/messages/photo",
            formData,
          );

        console.log(
          "✅ Réponse upload reçue :",
          response,
        );

        console.log(
          "✅ Status upload :",
          response.status,
        );

        console.log(
          "✅ Data upload :",
          response.data,
        );

        photoUrl =
          response.data?.data?.photo_url ??
          response.data?.photo_url ??
          null;

        console.log(
          "🖼️ photoUrl retournée :",
          photoUrl,
        );

        if (!photoUrl) {
          console.error(
            "❌ Aucune photo_url dans la réponse serveur.",
          );

          throw new Error(
            "Le serveur n'a pas retourné l'URL de la photo.",
          );
        }

        console.log(
          "========================================",
        );

        console.log(
          "✅ UPLOAD PHOTO TERMINÉ",
        );

        console.log(
          "========================================",
        );
      }

      const sendMessage = () => {
        console.log(
          "========================================",
        );

        console.log(
          "📤 ENVOI SOCKET MESSAGE",
        );

        console.log(
          "📤 Payload :",
          {
            conversationId: id,
            contenu: trimmedContent,
            photo_url: photoUrl,
          },
        );

        console.log(
          "📡 Socket :",
          {
            id: socket.id,
            connected: socket.connected,
          },
        );

        socket.emit(
          "send_message",
          {
            conversationId: id,
            contenu: trimmedContent,
            photo_url: photoUrl,
          },
        );

        console.log(
          "✅ socket.emit(send_message) exécuté",
        );

        console.log(
          "========================================",
        );
      };

      if (socket.connected) {
        console.log(
          "🚀 Socket connecté, envoi immédiat",
        );

        sendMessage();

        return true;
      }

      console.log(
        "⏳ Socket non connecté, attente du connect...",
      );

      await new Promise(
        (resolve, reject) => {
          let timeoutId;

          const handleConnect = () => {
            console.log(
              "✅ Socket reconnecté.",
            );

            window.clearTimeout(
              timeoutId,
            );

            socket.off(
              "connect",
              handleConnect,
            );

            sendMessage();

            resolve();
          };

          socket.once(
            "connect",
            handleConnect,
          );

          timeoutId =
            window.setTimeout(() => {
              console.error(
                "❌ Timeout connexion Socket.IO.",
              );

              socket.off(
                "connect",
                handleConnect,
              );

              reject(
                new Error(
                  "Impossible de se connecter au serveur de messagerie.",
                ),
              );
            }, 5000);
        },
      );

      return true;
    } catch (requestError) {
      console.error(
        "========================================",
      );

      console.error(
        "❌ ERREUR ENVOI MESSAGE",
      );

      console.error(
        "❌ Erreur complète :",
        requestError,
      );

      console.error(
        "❌ Axios error :",
        {
          message:
            requestError.message,
          code:
            requestError.code,
          status:
            requestError.response?.status,
        },
      );

      console.error(
        "❌ Réponse serveur :",
        requestError.response?.data,
      );

      console.error(
        "❌ Headers réponse serveur :",
        requestError.response?.headers,
      );

      console.error(
        "❌ Configuration Axios :",
        requestError.config,
      );

      console.error(
        "========================================",
      );

      setError(
        // 413 : refusé par nginx avant d'atteindre l'API (photo trop lourde)
        (requestError.response?.status === 413
          ? "Photo trop lourde. Choisis une image plus petite."
          : null) ||
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        requestError.message ||
        "Impossible d'envoyer le message.",
      );

      return false;
    } finally {
      console.log(
        "🔚 Fin handleSendMessage",
      );

      setIsSending(false);
    }
  };

  const handleProposalUpdate = async (
    proposalId,
    statut,
  ) => {
    if (
      !proposalId ||
      updatingProposalId
    ) {
      return;
    }

    try {
      setUpdatingProposalId(
        proposalId,
      );

      setError("");

      const updatedProposal =
        await updateProposal(
          proposalId,
          statut,
        );

      setMessages(
        (currentMessages) =>
          currentMessages.map(
            (message) => {
              const messageProposalId =
                message?.proposition
                  ?.Id_propositions_troc;

              if (
                String(
                  messageProposalId,
                ) !==
                String(proposalId)
              ) {
                return message;
              }

              return {
                ...message,
                proposition: {
                  ...message.proposition,
                  ...(updatedProposal ||
                    {}),
                  statut,
                },
              };
            },
          ),
      );
    } catch (requestError) {
      console.error(
        "Erreur modification proposition :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        requestError.message ||
        "Impossible de modifier la proposition.",
      );
    } finally {
      setUpdatingProposalId(
        null,
      );
    }
  };

  const handleReception = async (
    proposalId,
    resultat,
    description,
  ) => {
    if (!proposalId || updatingProposalId) {
      return;
    }

    try {
      setUpdatingProposalId(proposalId);
      setError("");

      const updatedProposal = await confirmReception(
        proposalId,
        resultat,
        description,
      );

      setMessages((currentMessages) =>
        currentMessages.map((message) => {
          if (
            String(message?.proposition?.Id_propositions_troc) !==
            String(proposalId)
          ) {
            return message;
          }

          return {
            ...message,
            proposition: {
              ...message.proposition,
              reception_demandeur:
                updatedProposal?.reception_demandeur ??
                message.proposition.reception_demandeur,
              reception_proprietaire:
                updatedProposal?.reception_proprietaire ??
                message.proposition.reception_proprietaire,
            },
          };
        }),
      );
    } catch (requestError) {
      console.error(
        "Erreur confirmation réception :",
        requestError,
      );

      setError(
        requestError.response?.data?.message ||
        requestError.response?.data?.error ||
        requestError.message ||
        "Impossible d'enregistrer ta réponse.",
      );
    } finally {
      setUpdatingProposalId(null);
    }
  };

  // Ouverture et nouveau message : on descend au dernier message,
  // sauf si l'utilisateur est remonté lire l'historique
  const lastMessageId =
    messages[messages.length - 1]?.Id_messages ?? messages.length;

  useLayoutEffect(() => {
    const element = scrollRef.current;

    if (element && stickToBottomRef.current) {
      element.scrollTop = element.scrollHeight;
    }
  }, [lastMessageId, isLoading]);

  const hasMessages = messages.length > 0;

  // Photos et panneaux chargés après coup agrandissent la liste :
  // on reste en bas tant que l'utilisateur n'est pas remonté
  useEffect(() => {
    const element = scrollRef.current;
    const content = element?.firstElementChild;

    if (!element || !content || typeof ResizeObserver === "undefined") {
      return undefined;
    }

    const observer = new ResizeObserver(() => {
      if (stickToBottomRef.current) {
        element.scrollTop = element.scrollHeight;
      }
    });

    observer.observe(content);

    return () => observer.disconnect();
  }, [isLoading, hasMessages]);

  // Mobile : la conversation suit la zone visible (clavier ouvert compris)
  // pour que l'en-tête et la barre de saisie ne bougent jamais
  useEffect(() => {
    const viewport = window.visualViewport;
    const element = shellRef.current;

    if (!viewport || !element) {
      return undefined;
    }

    const update = () => {
      element.style.setProperty("--chat-vh", `${viewport.height}px`);
      element.style.setProperty("--chat-offset", `${viewport.offsetTop}px`);

      if (stickToBottomRef.current && scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);

    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, []);

  const handleMessagesScroll = (event) => {
    const element = event.currentTarget;

    stickToBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < 120;
  };

  if (error && !conversation) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 text-text">
        <div className="w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-sm">
          <div className="text-4xl">
            ⚠️
          </div>

          <h1 className="mt-4 text-lg font-bold">
            Une erreur est survenue
          </h1>

          <p className="mt-2 text-sm text-muted">
            {error}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main
      ref={shellRef}
      className="flex min-h-0 flex-1 flex-col overflow-hidden overscroll-none bg-background text-text max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:z-30 max-md:h-[var(--chat-vh,100dvh)] max-md:translate-y-[var(--chat-offset,0px)] md:rounded-3xl md:border-2 md:border-text md:shadow-[4px_5px_0_rgba(14,11,31,0.85)]">
      {conversation && (
        <ConversationHeader
          conversation={conversation}
          onReport={() => {
            setReportState({ isSubmitting: false, error: "", success: "" });
            setIsReportOpen(true);
          }}
        />
      )}

      <div
        ref={scrollRef}
        onScroll={handleMessagesScroll}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-4 pt-3 sm:px-5 lg:px-8"
      >
        {isLoading ? (
          <MessageList
            messages={[]}
            currentUser={currentUser}
            isLoading
          />
        ) : messages.length === 0 ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
                💬
              </div>

              <h2 className="mt-4 text-base font-bold text-text">
                Aucun message
              </h2>

              <p className="mt-1 text-sm text-muted">
                Commencez la conversation.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => {
              const proposal =
                message?.proposition;

              if (
                proposal &&
                message?.type === "reception_check"
              ) {
                const proposalId =
                  proposal?.Id_propositions_troc;

                return (
                  <div
                    key={message?.Id_messages}
                    className="flex w-full justify-center"
                  >
                    <ReceptionCheckMessage
                      message={message}
                      currentUserId={currentUserId}
                      isUpdating={
                        String(updatingProposalId) ===
                        String(proposalId)
                      }
                      onConfirm={(resultat, description) =>
                        handleReception(
                          proposalId,
                          resultat,
                          description,
                        )
                      }
                    />
                  </div>
                );
              }

              if (proposal) {
                const proposalId =
                  proposal?.Id_propositions_troc;

                return (
                  <div
                    key={
                      message?.Id_messages ||
                      proposalId
                    }
                    className={`flex w-full ${
                      String(message?.Id_users) === String(currentUserId)
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <ProposalsMessage
                      message={message}
                      currentUserId={
                        currentUserId
                      }
                      otherUser={otherUser}
                      isUpdating={
                        String(
                          updatingProposalId,
                        ) ===
                        String(
                          proposalId,
                        )
                      }
                      onAccept={() =>
                        handleProposalUpdate(
                          proposalId,
                          "acceptee",
                        )
                      }
                      onRefuse={() =>
                        handleProposalUpdate(
                          proposalId,
                          "refusee",
                        )
                      }
                    />
                  </div>
                );
              }

              return (
                <MessageBubble
                  key={
                    message?.Id_messages
                  }
                  message={message}
                  currentUser={
                    currentUser
                  }
                />
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="shrink-0 border-t border-red-100 bg-red-50 px-4 py-2 text-center text-xs text-red-600">
          {error}
        </div>
      )}

      <MessageInput
        onSend={handleSendMessage}
        isSending={isSending}
      />

      {isReportOpen && (
        <UserReportModal
          userName={otherUser?.pseudo || "cet utilisateur"}
          isSubmitting={reportState.isSubmitting}
          error={reportState.error}
          success={reportState.success}
          onClose={() => {
            if (!reportState.isSubmitting) setIsReportOpen(false);
          }}
          onSubmit={handleReportUser}
        />
      )}
    </main>
  );
}

export default Conversation;
