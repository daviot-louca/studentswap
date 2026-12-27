function BadgeImage({ badge, className = "h-24 w-24" }) {
  if (badge.code.startsWith("secret-")) {
    return (
      <span
        aria-hidden="true"
        className={`flex items-center justify-center p-[8%] ${className}`}
      >
        <span className="flex h-full w-full items-center justify-center rounded-full border-2 border-dashed border-muted bg-[#E4E1F2] font-display text-2xl font-bold text-muted">
          ?
        </span>
      </span>
    );
  }

  return (
    <img
      src={`/images/badges/badge-${badge.code}.webp`}
      alt=""
      loading="lazy"
      draggable={false}
      className={`object-contain ${className} ${badge.debloque ? "" : "opacity-35 grayscale"}`}
    />
  );
}

export default BadgeImage;
