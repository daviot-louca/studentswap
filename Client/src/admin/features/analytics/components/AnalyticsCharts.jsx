function AnalyticsCharts({
  activity = [],
  swipes = {},
  propositions = {},
  reports = {},
}) {
  const getNumber = (value) => {
    const number = Number(value);

    return Number.isFinite(number) ? number : 0;
  };

  /*
   * ============================================================
   * ACTIVITÉ
   * ============================================================
   *
   * Le backend renvoie :
   *
   * [
   *   {
   *     date: "2026-10-04",
   *     event: "USER_LOGIN",
   *     count: 3
   *   },
   *   ...
   * ]
   *
   * On regroupe donc les événements par date.
   */

  const activityRows = Array.isArray(activity)
    ? activity
    : [];

  const activityByDate = activityRows.reduce(
    (accumulator, item) => {
      const date =
        item?.date ||
        item?.day ||
        item?.period ||
        "Inconnu";

      if (!accumulator[date]) {
        accumulator[date] = {
          date,
          events: 0,
        };
      }

      accumulator[date].events += getNumber(item?.count);

      return accumulator;
    },
    {},
  );

  const groupedActivity = Object.values(
    activityByDate,
  );

  const maxActivity = Math.max(
    ...groupedActivity.map((item) =>
      getNumber(item.events),
    ),
    1,
  );

  /*
   * ============================================================
   * SWIPES
   * ============================================================
   */

  const swipeLeft = getNumber(
    swipes?.left ??
      swipes?.swipeLeft ??
      swipes?.SWIPE_LEFT ??
      0,
  );

  const swipeRight = getNumber(
    swipes?.right ??
      swipes?.swipeRight ??
      swipes?.SWIPE_RIGHT ??
      0,
  );

  const totalSwipes = getNumber(
    swipes?.total ??
      swipeLeft + swipeRight,
  );

  const rightPercentage =
    totalSwipes > 0
      ? Math.round(
          (swipeRight / totalSwipes) * 100,
        )
      : 0;

  const leftPercentage =
    totalSwipes > 0
      ? Math.round(
          (swipeLeft / totalSwipes) * 100,
        )
      : 0;

  /*
   * ============================================================
   * PROPOSITIONS
   * ============================================================
   */

  const propositionCreated = getNumber(
    propositions?.created ??
      propositions?.PROPOSAL_CREATED ??
      0,
  );

  const propositionAccepted = getNumber(
    propositions?.accepted ??
      propositions?.PROPOSAL_ACCEPTED ??
      0,
  );

  const propositionRefused = getNumber(
    propositions?.refused ??
      propositions?.PROPOSAL_REFUSED ??
      0,
  );

  const propositionTotal = getNumber(
    propositions?.total ??
      propositionCreated +
        propositionAccepted +
        propositionRefused,
  );

  /*
   * ============================================================
   * SIGNALMENTS
   * ============================================================
   */

  const reportCreated = getNumber(
    reports?.created ??
      reports?.REPORT_CREATED ??
      0,
  );

  const reportResolved = getNumber(
    reports?.resolved ??
      reports?.REPORT_RESOLVED ??
      0,
  );

  const reportRejected = getNumber(
    reports?.rejected ??
      reports?.REPORT_REJECTED ??
      0,
  );

  const reportTotal = getNumber(
    reports?.total ??
      reportCreated +
        reportResolved +
        reportRejected,
  );

  return (
    <div className="space-y-6">
      {/* ======================================================
          ACTIVITÉ
      ======================================================= */}

      <section className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <div className="mb-5">
          <h3 className="font-display text-lg font-bold text-text">
            Activité récente
          </h3>

          <p className="mt-1 text-sm text-muted">
            Nombre d'événements enregistrés par jour.
          </p>
        </div>

        {groupedActivity.length === 0 ? (
          <div className="flex min-h-40 items-center justify-center rounded-xl border-2 border-dashed border-text bg-background">
            <p className="text-sm font-semibold text-muted">
              Aucune donnée d'activité.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {groupedActivity.map(
              (item, index) => {
                const events = getNumber(
                  item.events,
                );

                const percentage =
                  (events / maxActivity) * 100;

                return (
                  <div
                    key={`${item.date}-${index}`}
                    className="grid gap-2 sm:grid-cols-[110px_1fr]"
                  >
                    <div className="text-xs font-bold text-muted">
                      {item.date}
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between gap-3 text-xs">
                        <span className="font-semibold text-text">
                          Événements
                        </span>

                        <span className="font-bold text-text">
                          {events}
                        </span>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full border border-text bg-background">
                        <div
                          className="h-full rounded-full bg-jaune"
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              },
            )}
          </div>
        )}
      </section>

      {/* ======================================================
          SWIPES + PROPOSITIONS
      ======================================================= */}

      <section className="grid gap-6 lg:grid-cols-2">
        {/* SWIPES */}

        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <h3 className="font-display text-lg font-bold text-text">
            Swipes
          </h3>

          <p className="mt-1 text-sm text-muted">
            Répartition des swipes gauche et droite.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-text">
                  Swipe droite
                </span>

                <span className="font-bold text-text">
                  {swipeRight} ({rightPercentage}%)
                </span>
              </div>

              <div className="h-4 overflow-hidden rounded-full border-2 border-text bg-background">
                <div
                  className="h-full bg-jaune"
                  style={{
                    width: `${rightPercentage}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-semibold text-text">
                  Swipe gauche
                </span>

                <span className="font-bold text-text">
                  {swipeLeft} ({leftPercentage}%)
                </span>
              </div>

              <div className="h-4 overflow-hidden rounded-full border-2 border-text bg-background">
                <div
                  className="h-full bg-text"
                  style={{
                    width: `${leftPercentage}%`,
                  }}
                />
              </div>
            </div>

            <div className="border-t-2 border-text pt-4">
              <p className="text-xs font-semibold text-muted">
                Total
              </p>

              <p className="mt-1 font-display text-2xl font-bold text-text">
                {totalSwipes}
              </p>
            </div>
          </div>
        </div>

        {/* PROPOSITIONS */}

        <div className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <h3 className="font-display text-lg font-bold text-text">
            Propositions
          </h3>

          <p className="mt-1 text-sm text-muted">
            État des propositions d'échange.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border-2 border-text bg-background p-4">
              <p className="text-xs font-semibold text-muted">
                Créées
              </p>

              <p className="mt-1 font-display text-2xl font-bold text-text">
                {propositionCreated}
              </p>
            </div>

            <div className="rounded-xl border-2 border-text bg-green-100 p-4">
              <p className="text-xs font-semibold text-muted">
                Acceptées
              </p>

              <p className="mt-1 font-display text-2xl font-bold text-text">
                {propositionAccepted}
              </p>
            </div>

            <div className="rounded-xl border-2 border-text bg-rose-100 p-4">
              <p className="text-xs font-semibold text-muted">
                Refusées
              </p>

              <p className="mt-1 font-display text-2xl font-bold text-text">
                {propositionRefused}
              </p>
            </div>
          </div>

          <div className="mt-4 border-t-2 border-text pt-4">
            <p className="text-xs font-semibold text-muted">
              Total
            </p>

            <p className="mt-1 font-display text-2xl font-bold text-text">
              {propositionTotal}
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================
          MODÉRATION
      ======================================================= */}

      <section className="rounded-2xl border-2 border-text bg-white p-5 shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <h3 className="font-display text-lg font-bold text-text">
          Modération
        </h3>

        <p className="mt-1 text-sm text-muted">
          État des signalements enregistrés.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-semibold text-muted">
              Signalements
            </p>

            <p className="mt-1 font-display text-2xl font-bold text-text">
              {reportCreated}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-green-100 p-4">
            <p className="text-xs font-semibold text-muted">
              Traités
            </p>

            <p className="mt-1 font-display text-2xl font-bold text-text">
              {reportResolved}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-rose-100 p-4">
            <p className="text-xs font-semibold text-muted">
              Rejetés
            </p>

            <p className="mt-1 font-display text-2xl font-bold text-text">
              {reportRejected}
            </p>
          </div>

          <div className="rounded-xl border-2 border-text bg-background p-4">
            <p className="text-xs font-semibold text-muted">
              Total
            </p>

            <p className="mt-1 font-display text-2xl font-bold text-text">
              {reportTotal}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AnalyticsCharts;