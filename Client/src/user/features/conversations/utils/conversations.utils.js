export function getConversationId(conversation) {
  return (
    conversation?.Id_conversations ??
    conversation?.id ??
    conversation?.Id_conversation ??
    null
  );
}

export function getMessageId(message) {
  return (
    message?.Id_messages ??
    message?.id ??
    message?.Id_message ??
    null
  );
}

export function getMessageContent(message) {
  return (
    message?.contenu ??
    message?.content ??
    message?.message ??
    ""
  );
}

export function getMessageDate(message) {
  return (
    message?.createdAt ??
    message?.created_at ??
    message?.date_creation ??
    message?.date ??
    null
  );
}

export function getStoredCurrentUserId() {
  try {
    const storedUser = JSON.parse(
      localStorage.getItem("studentswap_user") || "null",
    );
    const storedAuth = JSON.parse(
      localStorage.getItem("studentswap_auth") || "null",
    );
    const user = storedUser ?? storedAuth?.user ?? null;

    return (
      user?.Id_users ??
      user?.id ??
      user?.Id_user ??
      user?.user?.Id_users ??
      user?.user?.id ??
      user?.user?.Id_user ??
      null
    );
  } catch (_error) {
    return null;
  }
}

export function getOtherParticipant(conversation) {
  const participants = Array.isArray(conversation?.participants)
    ? conversation.participants
    : [];

  if (participants.length === 0) {
    return null;
  }

  const currentUserId =
    conversation?.currentUser?.Id_users ??
    conversation?.currentUser?.id ??
    conversation?.currentUser?.Id_user ??
    conversation?.me?.Id_users ??
    conversation?.me?.id ??
    conversation?.me?.Id_user ??
    getStoredCurrentUserId();

  const otherParticipant = participants.find((participant) => {
    const participantUser = participant?.user ?? participant;

    const participantUserId =
      participantUser?.Id_users ??
      participantUser?.id ??
      participantUser?.Id_user ??
      null;

    if (!currentUserId || !participantUserId) {
      return false;
    }

    return String(participantUserId) !== String(currentUserId);
  });

  return otherParticipant?.user ?? otherParticipant ?? null;
}

export function getConversationTitle(conversation) {
  const otherUser = getOtherParticipant(conversation);

  if (otherUser) {
    return otherUser?.pseudo || "Utilisateur";
  }

  if (conversation?.titre) {
    return conversation.titre;
  }

  if (conversation?.name) {
    return conversation.name;
  }

  const user =
    conversation?.user ??
    conversation?.otherUser ??
    conversation?.participant ??
    conversation?.destinataire;

  if (user) {
    return user?.pseudo || "Utilisateur";
  }

  return "Conversation";
}

export function getConversationUser(conversation) {
  const otherUser = getOtherParticipant(conversation);

  if (otherUser) {
    return otherUser;
  }

  return (
    conversation?.user ??
    conversation?.otherUser ??
    conversation?.participant ??
    conversation?.destinataire ??
    null
  );
}

export function getUserName(user) {
  if (!user) {
    return "Utilisateur";
  }

  return (
    user?.pseudo ||
    "Utilisateur"
  );
}

export function getUserAvatar(user) {
  const value = (
    user?.photo ||
    user?.image ||
    user?.avatar ||
    user?.url ||
    user?.photos?.[0]?.photo ||
    null
  );

  if (!value || value.startsWith("http")) return value;
  return `${import.meta.env.VITE_API_URL || "http://localhost:3000"}${value.startsWith("/") ? "" : "/"}${value}`;
}

export function formatMessageDate(date) {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatConversationDate(date) {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function formatRelativeMessageTime(date) {
  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  const differenceInSeconds = Math.max(
    0,
    Math.floor((Date.now() - parsedDate.getTime()) / 1000),
  );

  if (differenceInSeconds < 10) {
    return "à l'instant";
  }

  if (differenceInSeconds < 60) {
    return `il y a ${differenceInSeconds} s`;
  }

  const differenceInMinutes = Math.floor(differenceInSeconds / 60);

  if (differenceInMinutes < 60) {
    return `il y a ${differenceInMinutes} min`;
  }

  const differenceInHours = Math.floor(differenceInMinutes / 60);

  if (differenceInHours < 24) {
    return `il y a ${differenceInHours} h`;
  }

  const differenceInDays = Math.floor(differenceInHours / 24);

  if (differenceInDays < 7) {
    return `il y a ${differenceInDays} j`;
  }

  return parsedDate.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
  });
}

export function isMessageFromCurrentUser(message, currentUser) {
  if (!message || !currentUser) {
    return false;
  }

  const messageUserId =
    message?.Id_users ??
    message?.userId ??
    message?.user?.Id_users ??
    message?.user?.id;

  const currentUserId =
    currentUser?.Id_users ??
    currentUser?.id;

  if (!messageUserId || !currentUserId) {
    return false;
  }

  return String(messageUserId) === String(currentUserId);
}
