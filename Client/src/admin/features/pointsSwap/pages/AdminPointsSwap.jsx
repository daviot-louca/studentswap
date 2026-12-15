/* eslint-disable react-hooks/set-state-in-effect */

import { useCallback, useEffect, useState } from "react";

import api from "../../../client.api";
import {
  createAdminPointSwap,
  deleteAdminPointSwap,
  getAdminPointsSwap,
  updateAdminPointSwap,
} from "../api/pointsSwap.api";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

const EMPTY_FORM = {
  nom: "",
  lieu: "",
  Id_villes: "",
  actif: true,
  creneaux: [{ jour: 1, debut: "12:00", fin: "13:30" }],
};

const inputClass =
  "w-full rounded-xl border-2 border-text bg-white px-3 py-2 text-sm text-text outline-none focus:border-primary";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.details?.[0]?.message ||
  error?.response?.data?.error ||
  error?.response?.data?.message ||
  fallback;

/*
 * Points Swap : lieux fixes du campus avec des créneaux fixes,
 * proposés aux étudiants pour se remettre un objet.
 */
function AdminPointsSwap() {
  const [points, setPoints] = useState([]);
  const [villes, setVilles] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      setError("");
      const [pointsData, villesResponse] = await Promise.all([
        getAdminPointsSwap(),
        api.get("/villes"),
      ]);

      setPoints(pointsData);
      setVilles(villesResponse.data?.villes ?? []);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Impossible de charger les points Swap."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const updateCreneau = (index, field, value) => {
    setForm((current) => ({
      ...current,
      creneaux: current.creneaux.map((creneau, position) =>
        position === index
          ? { ...creneau, [field]: field === "jour" ? Number(value) : value }
          : creneau,
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      nom: form.nom.trim(),
      lieu: form.lieu.trim(),
      Id_villes: form.Id_villes || null,
      actif: form.actif,
      creneaux: form.creneaux,
    };

    try {
      setIsSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await updateAdminPointSwap(editingId, payload);
        setMessage("Point Swap modifié.");
      } else {
        await createAdminPointSwap(payload);
        setMessage("Point Swap créé.");
      }

      resetForm();
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Enregistrement impossible."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (point) => {
    setEditingId(point.Id_points_swap);
    setMessage("");
    setForm({
      nom: point.nom,
      lieu: point.lieu,
      Id_villes: point.Id_villes || "",
      actif: point.actif,
      creneaux: point.creneaux?.length ? point.creneaux : EMPTY_FORM.creneaux,
    });
  };

  const handleDelete = async (point) => {
    if (!window.confirm(`Supprimer le point Swap « ${point.nom} » ?`)) {
      return;
    }

    try {
      setError("");
      const result = await deleteAdminPointSwap(point.Id_points_swap);

      setMessage(
        result?.deactivated
          ? "Ce point a déjà servi à des rendez-vous : il est désactivé au lieu d'être supprimé."
          : "Point Swap supprimé.",
      );

      if (editingId === point.Id_points_swap) {
        resetForm();
      }

      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Suppression impossible."));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-text">Points Swap</h1>
        <p className="mt-1 text-sm text-muted">
          Lieux fixes du campus et créneaux où les étudiants se retrouvent pour se remettre un objet.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border-2 border-text bg-white p-5"
      >
        <h2 className="font-display text-lg font-bold text-text">
          {editingId ? "Modifier le point Swap" : "Nouveau point Swap"}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block space-y-1 text-sm font-semibold text-text">
            <span>Nom</span>
            <input
              value={form.nom}
              onChange={(event) => setForm({ ...form, nom: event.target.value })}
              placeholder="RU Libération"
              required
              className={inputClass}
            />
          </label>

          <label className="block space-y-1 text-sm font-semibold text-text">
            <span>Ville</span>
            <select
              value={form.Id_villes}
              onChange={(event) => setForm({ ...form, Id_villes: event.target.value })}
              className={inputClass}
            >
              <option value="">—</option>
              {villes.map((ville) => (
                <option key={ville.Id_villes} value={ville.Id_villes}>
                  {ville.nom}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-sm font-semibold text-text">
          <span>Lieu exact</span>
          <textarea
            value={form.lieu}
            onChange={(event) => setForm({ ...form, lieu: event.target.value })}
            placeholder="Devant l'entrée du RU Libération, à côté de l'affiche Point Swap"
            rows={2}
            required
            className={inputClass}
          />
        </label>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold text-text">Créneaux (heure de Paris)</legend>

          {form.creneaux.map((creneau, index) => (
            <div key={index} className="flex flex-wrap items-center gap-2">
              <select
                value={creneau.jour}
                onChange={(event) => updateCreneau(index, "jour", event.target.value)}
                className={`${inputClass} w-36`}
                aria-label="Jour"
              >
                {JOURS.map((jour, position) => (
                  <option key={jour} value={position + 1}>
                    {jour}
                  </option>
                ))}
              </select>

              <input
                type="time"
                value={creneau.debut}
                onChange={(event) => updateCreneau(index, "debut", event.target.value)}
                className={`${inputClass} w-32`}
                aria-label="Début"
                required
              />

              <span className="text-sm text-muted">à</span>

              <input
                type="time"
                value={creneau.fin}
                onChange={(event) => updateCreneau(index, "fin", event.target.value)}
                className={`${inputClass} w-32`}
                aria-label="Fin"
                required
              />

              {form.creneaux.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      creneaux: form.creneaux.filter((_, position) => position !== index),
                    })
                  }
                  className="rounded-xl border-2 border-text px-3 py-2 text-sm font-bold text-text"
                  aria-label="Retirer le créneau"
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                creneaux: [...form.creneaux, { jour: 1, debut: "12:00", fin: "13:30" }],
              })
            }
            className="text-sm font-bold text-primary underline"
          >
            + Ajouter un créneau
          </button>
        </fieldset>

        <label className="flex items-center gap-2 text-sm font-semibold text-text">
          <input
            type="checkbox"
            checked={form.actif}
            onChange={(event) => setForm({ ...form, actif: event.target.checked })}
          />
          Proposé aux étudiants
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-xl border-2 border-text bg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
          >
            {isSaving ? "Enregistrement…" : editingId ? "Enregistrer" : "Créer le point Swap"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border-2 border-text px-4 py-2 text-sm font-bold text-text"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </p>
      )}

      <section className="space-y-3">
        {isLoading ? (
          <p className="text-sm text-muted">Chargement…</p>
        ) : points.length === 0 ? (
          <p className="text-sm text-muted">Aucun point Swap pour le moment.</p>
        ) : (
          points.map((point) => (
            <article
              key={point.Id_points_swap}
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border-2 border-text bg-white p-4"
            >
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-text">
                  {point.nom}
                  {point.ville?.nom ? ` · ${point.ville.nom}` : ""}
                  {!point.actif && (
                    <span className="ml-2 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-muted">
                      inactif
                    </span>
                  )}
                </h3>
                <p className="mt-1 text-sm text-muted">{point.lieu}</p>
                <ul className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-text">
                  {(point.creneaux || []).map((creneau, index) => (
                    <li key={index} className="rounded-full bg-background px-2 py-1">
                      {JOURS[creneau.jour - 1]} {creneau.debut}–{creneau.fin}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleEdit(point)}
                  className="rounded-xl border-2 border-text px-3 py-2 text-sm font-bold text-text"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(point)}
                  className="rounded-xl border-2 border-red-600 px-3 py-2 text-sm font-bold text-red-600"
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}

export default AdminPointsSwap;
