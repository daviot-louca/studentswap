import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Flag, MoreVertical, UserRound } from "lucide-react";

import {
  getConversationTitle,
  getConversationUser,
  getUserAvatar,
} from "../utils/conversations.utils";

function ConversationHeader({ conversation, onReport }) {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const title = getConversationTitle(conversation);
  const user = getConversationUser(conversation);
  const avatar = getUserAvatar(user);
  const userId = user?.Id_users ?? user?.id ?? user?.Id_user ?? null;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleViewProfile = () => {
    setIsMenuOpen(false);
    if (userId) navigate(`/users/${userId}`);
  };

  const handleReport = () => {
    setIsMenuOpen(false);
    onReport?.();
  };

  return (
    <header className="sticky top-0 z-20 flex min-h-16 items-center gap-2 border-b border-gray-100 bg-white px-3 py-3 sm:gap-3 sm:px-5 lg:px-8">
      <button
        type="button"
        onClick={() => navigate("/messages")}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background text-xl transition hover:scale-105"
        aria-label="Retour aux conversations"
      >
        ←
      </button>

      {avatar ? (
        <img
          src={avatar}
          alt={title}
          className="h-10 w-10 rounded-full object-cover"
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
          {title.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <h1 className="truncate text-sm font-bold text-text sm:text-base">{title}</h1>
        <p className="text-xs text-muted">StudentSwap</p>
      </div>

      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-text transition hover:bg-primary/10"
          aria-label="Options de la conversation"
          aria-expanded={isMenuOpen}
          title="Options de la conversation"
        >
          <MoreVertical size={21} />
        </button>

        {isMenuOpen && (
          <div className="absolute right-0 top-12 z-40 w-48 overflow-hidden rounded-2xl border-2 border-text bg-white p-1.5 shadow-[3px_4px_0_rgba(14,11,31,0.85)]">
            <button
              type="button"
              onClick={handleViewProfile}
              disabled={!userId}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-text transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UserRound size={17} />
              Voir le profil
            </button>
            <button
              type="button"
              onClick={handleReport}
              disabled={!userId}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-text transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Flag size={17} />
              Signaler
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default ConversationHeader;
