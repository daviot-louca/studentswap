import { useEffect, useState } from "react";

function ModerationDetailModal({
  report,
  isOpen,
  onClose,
  onReject,
  onModerate,
  onDeleteArticle,
  loading = false,
}) {
  const [actionError, setActionError] = useState("");
  const [showModerationOptions, setShowModerationOptions] =
    useState(false);

  const [sanction, setSanction] = useState("none");
  const [suspensionDuration, setSuspensionDuration] =
    useState("7");
  const [sanctionReason, setSanctionReason] =
    useState("");

  useEffect(() => {
    if (!isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActionError("");
      setShowModerationOptions(false);
      setSanction("none");
      setSuspensionDuration("7");
      setSanctionReason("");
    }
  }, [isOpen]);

  if (!isOpen || !report) {
    return null;
  }

  const getUserName = (user) => {
    if (!user) return "—";

    const fullName = [
      user.prenom,
      user.nom,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      fullName ||
      user.pseudo ||
      user.email ||
      "—"
    );
  };

  const statusLabels = {
    en_attente: "En attente",
    traite: "Traité",
    rejete: "Rejeté",
  };

  const sanctionLabels = {
    none: "Aucune sanction",
    warning: "Avertissement",
    suspension: "Suspension temporaire",
    ban: "Bannissement définitif",
  };

  const isPending =
    report.statut === "en_attente" ||
    !report.statut;

  const articleId =
    report.article?.Id_articles ||
    report.Id_articles;

  const reportedUserId =
    report.reportedUser?.Id_users ||
    report.Id_user_signale;

  const handleReject = async () => {
    try {
      setActionError("");

      await onReject(report.Id_reports);
    } catch (err) {
      setActionError(
        err?.response?.data?.message ||
          "Impossible de rejeter ce signalement.",
      );
    }
  };

  const handleModerate = async () => {
    if (typeof onModerate !== "function") {
      setActionError(
        "La fonction de modération n'est pas configurée.",
      );
      return;
    }

    if (!reportedUserId && sanction !== "none") {
      setActionError(
        "Impossible d'identifier l'utilisateur signalé.",
      );
      return;
    }

    if (
      sanction === "suspension" &&
      !suspensionDuration
    ) {
      setActionError(
        "Veuillez sélectionner une durée de suspension.",
      );
      return;
    }

    try {
      setActionError("");

      await onModerate({
        reportId: report.Id_reports,
        userId: reportedUserId || null,
        articleId: articleId || null,
        sanction,
        suspensionDuration:
          sanction === "suspension"
            ? Number(suspensionDuration)
            : null,
        reason:
          sanctionReason.trim() || null,
      });
    } catch (err) {
      setActionError(
        err?.response?.data?.message ||
          "Impossible d'appliquer la décision de modération.",
      );
    }
  };

  const handleDeleteArticle = async () => {
    if (!articleId) {
      setActionError(
        "Aucun article associé à ce signalement.",
      );
      return;
    }

    try {
      setActionError("");

      await onDeleteArticle(articleId);
    } catch (err) {
      setActionError(
        err?.response?.data?.message ||
          "Impossible de supprimer cet article.",
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-text/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="moderation-detail-title"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !loading
        ) {
          onClose();
        }
      }}
    >
      <div className="my-8 w-full max-w-3xl rounded-2xl border-2 border-text bg-white p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2
              id="moderation-detail-title"
              className="font-display text-xl font-bold text-text"
            >
              Examen du signalement
            </h2>

            <p className="mt-1 text-sm text-muted">
              Analysez le signalement et prenez
              une décision de modération.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Fermer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-text bg-background text-lg font-bold text-text disabled:cursor-not-allowed disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {actionError && (
          <div
            role="alert"
            className="mb-5 rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-medium text-text"
          >
            {actionError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Motif
            </p>

            <p className="mt-2 font-semibold text-text">
              {report.motif || "Sans motif"}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Statut
            </p>

            <p className="mt-2 font-semibold text-text">
              {statusLabels[report.statut] ||
                report.statut ||
                "En attente"}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Signalé par
            </p>

            <p className="mt-2 font-semibold text-text">
              {getUserName(report.user)}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">
              Utilisateur signalé
            </p>

            <p className="mt-2 font-semibold text-text">
              {getUserName(report.reportedUser)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-xl border-2 border-text bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Description du signalement
          </p>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-text">
            {report.description ||
              "Aucune description fournie."}
          </p>
        </div>

        <div className="mt-4 rounded-xl border-2 border-text bg-white p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-muted">
            Article concerné
          </p>

          {report.article ? (
            <div className="mt-3 space-y-2">
              <p className="font-semibold text-text">
                {report.article.titre ||
                  "Sans titre"}
              </p>

              {report.article.description && (
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted">
                  {report.article.description}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">
              L'article associé n'est plus
              disponible.
            </p>
          )}
        </div>

        {isPending && (
          <div className="mt-5 rounded-xl border-2 border-text bg-background p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-text">
                  Décision de modération
                </p>

                <p className="mt-1 text-sm text-muted">
                  Choisissez la sanction à appliquer
                  à l'utilisateur signalé.
                </p>
              </div>

              <span className="rounded-lg border-2 border-text bg-white px-3 py-1 text-xs font-bold text-text">
                {sanctionLabels[sanction]}
              </span>
            </div>

            <div className="mt-4">
              <label
                htmlFor="moderation-sanction"
                className="text-sm font-bold text-text"
              >
                Sanction
              </label>

              <select
                id="moderation-sanction"
                value={sanction}
                onChange={(event) =>
                  setSanction(event.target.value)
                }
                disabled={loading}
                className="mt-2 w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none"
              >
                <option value="none">
                  Aucune sanction
                </option>

                <option value="warning">
                  Avertissement
                </option>

                <option value="suspension">
                  Suspension temporaire
                </option>

                <option value="ban">
                  Bannissement définitif
                </option>
              </select>
            </div>

            {sanction === "suspension" && (
              <div className="mt-4">
                <label
                  htmlFor="suspension-duration"
                  className="text-sm font-bold text-text"
                >
                  Durée de la suspension
                </label>

                <select
                  id="suspension-duration"
                  value={suspensionDuration}
                  onChange={(event) =>
                    setSuspensionDuration(
                      event.target.value,
                    )
                  }
                  disabled={loading}
                  className="mt-2 w-full rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-medium text-text outline-none"
                >
                  <option value="1">
                    1 jour
                  </option>

                  <option value="3">
                    3 jours
                  </option>

                  <option value="7">
                    7 jours
                  </option>

                  <option value="14">
                    14 jours
                  </option>

                  <option value="30">
                    30 jours
                  </option>

                  <option value="90">
                    90 jours
                  </option>
                </select>
              </div>
            )}

            {sanction !== "none" && (
              <div className="mt-4">
                <label
                  htmlFor="sanction-reason"
                  className="text-sm font-bold text-text"
                >
                  Motif de la sanction
                </label>

                <textarea
                  id="sanction-reason"
                  value={sanctionReason}
                  onChange={(event) =>
                    setSanctionReason(
                      event.target.value,
                    )
                  }
                  disabled={loading}
                  maxLength={500}
                  rows={3}
                  placeholder="Expliquez la décision de modération..."
                  className="mt-2 w-full resize-none rounded-xl border-2 border-text bg-white px-4 py-3 text-sm text-text outline-none"
                />

                <p className="mt-1 text-right text-xs text-muted">
                  {sanctionReason.length}/500
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setShowModerationOptions(
                  (value) => !value,
                )
              }
              className="mt-4 text-sm font-bold underline underline-offset-2"
            >
              {showModerationOptions
                ? "Masquer les détails"
                : "Afficher les détails de la décision"}
            </button>

            {showModerationOptions && (
              <div className="mt-3 rounded-lg border-2 border-text bg-white p-3 text-sm text-muted">
                <p>
                  L'action sera enregistrée avec le
                  signalement afin de pouvoir être
                  exploitée dans Analytics.
                </p>

                {sanction === "suspension" && (
                  <p className="mt-2">
                    Le compte sera suspendu pendant{" "}
                    <strong>
                      {suspensionDuration} jour
                      {Number(suspensionDuration) > 1
                        ? "s"
                        : ""}
                    </strong>
                    .
                  </p>
                )}

                {sanction === "ban" && (
                  <p className="mt-2">
                    Le compte sera banni
                    définitivement.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex flex-col gap-3 border-t-2 border-text pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-xl border-2 border-text bg-background px-4 py-3 text-sm font-bold text-text transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Fermer
          </button>

          {isPending && (
            <>
              <button
                type="button"
                onClick={handleReject}
                disabled={loading}
                className="rounded-xl border-2 border-text bg-rose-100 px-4 py-3 text-sm font-bold text-text transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Traitement..."
                  : "Rejeter"}
              </button>

              <button
                type="button"
                onClick={handleModerate}
                disabled={loading}
                className="rounded-xl border-2 border-text bg-green-100 px-4 py-3 text-sm font-bold text-text transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Application..."
                  : "Appliquer la décision"}
              </button>
            </>
          )}

          {articleId && (
            <button
              type="button"
              onClick={handleDeleteArticle}
              disabled={loading}
              className="rounded-xl border-2 border-text bg-rose-200 px-4 py-3 text-sm font-bold text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading
                ? "Suppression..."
                : "Supprimer l'article"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ModerationDetailModal;