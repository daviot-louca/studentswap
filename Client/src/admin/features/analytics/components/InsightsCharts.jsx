import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

/*
 * Graphiques des statistiques admin.
 * Une seule série par graphique, couleur de la marque (bleu) :
 * l'identité vient du titre, jamais de la couleur seule.
 */

const SERIES_COLOR = "var(--color-bleu)";
const CARD =
  "rounded-2xl border-2 border-text bg-white p-4 shadow-[4px_4px_0_rgba(14,11,31,0.8)] sm:p-5";

const formatNumber = (value) =>
  new Intl.NumberFormat("fr-FR").format(Number(value) || 0);

const formatDay = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
  });

const percent = (part, total) =>
  total > 0 ? Math.round((part / total) * 100) : 0;

export function ChartCard({ title, subtitle, children, action }) {
  return (
    <section className={CARD}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-text">{title}</h3>
          {subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ---------- KPI avec évolution vs période précédente ---------- */

export function KpiTile({ label, current, previous }) {
  const diff = current - previous;
  const trend =
    previous === 0
      ? current > 0
        ? "Nouveau"
        : "—"
      : `${diff > 0 ? "+" : ""}${Math.round((diff / previous) * 100)} %`;

  const Icon = diff > 0 ? ArrowUpRight : diff < 0 ? ArrowDownRight : Minus;

  return (
    <div className="rounded-2xl border-2 border-text bg-white p-4 shadow-[3px_3px_0_rgba(14,11,31,0.8)]">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-text">
        {formatNumber(current)}
      </p>
      <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-muted">
        <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
        <span>
          {trend} <span className="font-normal">vs période précédente ({formatNumber(previous)})</span>
        </span>
      </p>
    </div>
  );
}

/* ---------- Courbe journalière avec survol ---------- */

const WIDTH = 720;
const HEIGHT = 220;
const PAD = { top: 16, right: 12, bottom: 28, left: 36 };

export function TimeSeriesChart({ data, label }) {
  const [hoverIndex, setHoverIndex] = useState(null);

  if (!data?.length) {
    return <p className="text-sm text-muted">Aucune donnée.</p>;
  }

  const max = Math.max(1, ...data.map((point) => point.count));
  // Graduation "ronde" pour l'axe Y
  const step = Math.max(1, Math.ceil(max / 4));
  const yMax = step * 4;

  const innerW = WIDTH - PAD.left - PAD.right;
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (index) =>
    PAD.left + (data.length === 1 ? innerW / 2 : (index / (data.length - 1)) * innerW);
  const y = (value) => PAD.top + innerH - (value / yMax) * innerH;

  const line = data
    .map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.count)}`)
    .join(" ");
  const area = `${line} L${x(data.length - 1)},${y(0)} L${x(0)},${y(0)} Z`;

  const labelEvery = Math.ceil(data.length / 6);
  const hovered = hoverIndex !== null ? data[hoverIndex] : null;

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    const svgX = ratio * WIDTH;
    const index = Math.round(((svgX - PAD.left) / innerW) * (data.length - 1));
    setHoverIndex(Math.min(data.length - 1, Math.max(0, index)));
  };

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${label} par jour`}
        onMouseMove={handleMove}
        onMouseLeave={() => setHoverIndex(null)}
      >
        {[0, 1, 2, 3, 4].map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(tick * step)}
              y2={y(tick * step)}
              stroke="currentColor"
              className="text-text/10"
            />
            <text
              x={PAD.left - 8}
              y={y(tick * step) + 4}
              textAnchor="end"
              className="fill-muted text-[11px]"
            >
              {tick * step}
            </text>
          </g>
        ))}

        {data.map((point, index) =>
          index % labelEvery === 0 ? (
            <text
              key={point.date}
              x={x(index)}
              y={HEIGHT - 8}
              textAnchor="middle"
              className="fill-muted text-[11px]"
            >
              {formatDay(point.date)}
            </text>
          ) : null,
        )}

        <path d={area} fill={SERIES_COLOR} opacity="0.12" />
        <path
          d={line}
          fill="none"
          stroke={SERIES_COLOR}
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {hovered && (
          <g>
            <line
              x1={x(hoverIndex)}
              x2={x(hoverIndex)}
              y1={PAD.top}
              y2={y(0)}
              stroke="currentColor"
              className="text-text/30"
              strokeDasharray="3 3"
            />
            <circle
              cx={x(hoverIndex)}
              cy={y(hovered.count)}
              r="5"
              fill={SERIES_COLOR}
              stroke="white"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-lg border-2 border-text bg-white px-2.5 py-1.5 text-xs shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
          style={{ left: `${(x(hoverIndex) / WIDTH) * 100}%` }}
        >
          <p className="font-semibold text-muted">{formatDay(hovered.date)}</p>
          <p className="font-bold text-text">
            {formatNumber(hovered.count)} {label.toLowerCase()}
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- Barres horizontales (classements) ---------- */

export function BarList({ items, emptyLabel = "Aucune donnée sur la période." }) {
  if (!items?.length) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }

  const max = Math.max(1, ...items.map((item) => item.count));
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.id || item.label} title={`${item.label} : ${item.count}`}>
          <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
            <span className="truncate font-semibold text-text">{item.label}</span>
            <span className="shrink-0 tabular-nums text-muted">
              <span className="font-bold text-text">{formatNumber(item.count)}</span>{" "}
              · {percent(item.count, total)} %
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-background">
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.max(2, (item.count / max) * 100)}%`,
                background: SERIES_COLOR,
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ---------- Entonnoir de conversion ---------- */

export function Funnel({ steps }) {
  const first = steps[0]?.count || 0;

  return (
    <ol className="space-y-3">
      {steps.map((step, index) => {
        const previous = index > 0 ? steps[index - 1].count : null;

        return (
          <li key={step.label}>
            <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold text-text">{step.label}</span>
              <span className="shrink-0 tabular-nums text-muted">
                <span className="font-bold text-text">{formatNumber(step.count)}</span>
                {previous !== null && (
                  <> · {percent(step.count, previous)} % de l’étape précédente</>
                )}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-background">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${first ? Math.max(2, (step.count / first) * 100) : 0}%`,
                  background: SERIES_COLOR,
                }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Vue tableau (accessibilité) ---------- */

export function SeriesTable({ data, label }) {
  return (
    <div className="max-h-64 overflow-auto rounded-xl border-2 border-text">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-background">
          <tr>
            <th className="px-3 py-2 font-bold text-text">Jour</th>
            <th className="px-3 py-2 text-right font-bold text-text">{label}</th>
          </tr>
        </thead>
        <tbody>
          {[...data].reverse().map((point) => (
            <tr key={point.date} className="border-t border-text/10">
              <td className="px-3 py-1.5 text-muted">{formatDay(point.date)}</td>
              <td className="px-3 py-1.5 text-right font-semibold tabular-nums text-text">
                {formatNumber(point.count)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
