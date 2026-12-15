function AdminConfirmModal({
    isOpen,
    title = "Confirmer l'action",
    message = "Êtes-vous sûr de vouloir continuer ?",
    confirmLabel = "Confirmer",
    cancelLabel = "Annuler",
    onConfirm,
    onCancel,
    loading = false,
    danger = true,
  }) {
    if (!isOpen) {
      return null;
    }
  
    const handleBackdropClick = (event) => {
      if (event.target === event.currentTarget && !loading) {
        onCancel?.();
      }
    };
  
    return (
      <div
        className="fixed inset-0 z-100 flex items-center justify-center bg-text/50 px-4 py-6"
        onMouseDown={handleBackdropClick}
        role="presentation"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-modal-title"
          className="max-h-[calc(100dvh-3rem)] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-text bg-white p-5 sm:p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)]"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-jaune font-display text-lg font-bold">
              !
            </div>
  
            <div className="min-w-0">
              <h2
                id="admin-confirm-modal-title"
                className="font-display text-lg font-bold text-text"
              >
                {title}
              </h2>
  
              <p className="mt-2 text-sm leading-6 text-muted">
                {message}
              </p>
            </div>
          </div>
  
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-bold text-text transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
            >
              {cancelLabel}
            </button>
  
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className={[
                "rounded-xl border-2 border-text px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition",
                "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
                "disabled:cursor-not-allowed disabled:opacity-50",
                danger ? "bg-rose-300" : "bg-jaune",
              ].join(" ")}
            >
              {loading ? "Chargement..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  export default AdminConfirmModal;