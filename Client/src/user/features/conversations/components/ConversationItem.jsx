import { useNavigate } from "react-router-dom";

import {
  getConversationId,
  getConversationTitle,
  getConversationUser,
  getStoredCurrentUserId,
  getUserAvatar,
  formatRelativeMessageTime,
} from "../utils/conversations.utils";
import UserAvatar from "../../../shared/components/UserAvatar";

function ConversationItem({ conversation, unreadCount = 0 }) {
  const navigate = useNavigate();

  const id = getConversationId(conversation);
  const title = getConversationTitle(conversation);
  const user = getConversationUser(conversation);
  const avatar = getUserAvatar(user);

  const lastMessageValue =
    conversation?.lastMessage ??
    conversation?.dernierMessage ??
    conversation?.message ??
    (Array.isArray(conversation?.messages)
      ? conversation.messages[0]
      : conversation?.messages) ??
    null;

  const lastMessage = Array.isArray(lastMessageValue)
    ? lastMessageValue[0]
    : lastMessageValue;

  const preview =
    lastMessage?.contenu ??
    lastMessage?.content ??
    lastMessage?.message ??
    conversation?.lastMessageContent ??
    "Aucun message";

  const date =
    lastMessage?.createdAt ??
    lastMessage?.created_at ??
    conversation?.updatedAt ??
    conversation?.updated_at ??
    conversation?.createdAt ??
    conversation?.created_at ??
    null;

  const unread = Number(unreadCount) || 0;
  const currentUserId =
    conversation?.currentUser?.Id_users ??
    conversation?.currentUser?.id ??
    getStoredCurrentUserId();
  const senderId =
    lastMessage?.Id_users ??
    lastMessage?.userId ??
    lastMessage?.user?.Id_users ??
    lastMessage?.user?.id ??
    null;
  const isOwnLastMessage = Boolean(
    currentUserId &&
      senderId &&
      String(currentUserId) === String(senderId),
  );
  const relativeTime = formatRelativeMessageTime(date);
  const statusLabel = relativeTime
    ? unread > 0
      ? `Nouveau message • ${relativeTime}`
      : isOwnLastMessage
        ? lastMessage?.lu
          ? `Vu ${relativeTime}`
          : `Envoyé ${relativeTime}`
        : `Reçu ${relativeTime}`
    : unread > 0
      ? "Nouveau message"
      : "";

  const handleClick = () => {
    if (!id) {
      return;
    }

    navigate(`/messages/${id}`);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-center gap-4 border-b border-gray-100 bg-white px-4 py-4 text-left transition hover:bg-background"
    >
      <UserAvatar
        src={avatar}
        name={title}
        className="h-14 w-14 text-lg"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h2 className="truncate text-sm font-bold text-text">
            {title}
          </h2>

          {date && (
            <span className="shrink-0 text-xs text-muted">
              {new Date(date).toDateString() === new Date().toDateString()
                ? new Date(date).toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
                : new Date(date).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "2-digit",
                })}
            </span>
          )}
        </div>

        <div className="mt-1 flex items-center gap-2">
          <p
            className={`min-w-0 flex-1 truncate text-sm ${
              unread > 0
                ? "font-semibold text-text"
                : "text-muted"
            }`}
          >
            {preview}
          </p>

          {unread > 0 && (
            <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </div>

        {statusLabel && (
          <p
            className={`mt-1 text-xs ${
              unread > 0
                ? "font-bold text-red-500"
                : "text-muted"
            }`}
          >
            {statusLabel}
          </p>
        )}
      </div>

      <span aria-hidden="true" className="shrink-0 text-lg text-muted">
        ›
      </span>
    </button>
  );
}

export default ConversationItem;
