import { useState } from "react";

/*
 * Photo de profil avec repli :
 * pas de photo, ou photo introuvable (404) -> première lettre
 * du pseudo sur fond rose.
 * className : taille, bordure, ombre, taille du texte.
 */
function UserAvatar({ src, name, alt, className = "" }) {
  // On mémorise l'URL en échec : si src change, on retente
  const [failedSrc, setFailedSrc] = useState(null);

  const initial = name?.trim()?.[0]?.toUpperCase() || "?";

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={alt ?? name ?? ""}
        onError={() => setFailedSrc(src)}
        className={`shrink-0 rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-label={alt ?? name ?? undefined}
      className={`flex shrink-0 items-center justify-center rounded-full bg-rose font-bold text-text ${className}`}
    >
      {initial}
    </span>
  );
}

export default UserAvatar;
