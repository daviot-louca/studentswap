import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import api from "../../user/shared/lib/api.js";
import { clearStoredSession, getStoredUser } from "../providers/session.js";

import AdminLayout from "../../admin/layout/AdminLayout";
import AdminLoginPage from "../../admin/pages/AdminLoginPage";

import AdminDashboard from "../../admin/features/dashboard/pages/AdminDashboard";
import AdminUsers from "../../admin/features/users/pages/AdminUsers";
import AdminArticles from "../../admin/features/articles/pages/AdminArticles";
import AdminReports from "../../admin/features/reports/pages/AdminReports";
import AdminCategories from "../../admin/features/categories/pages/AdminCategories";
import AdminSubCategories from "../../admin/features/subCategories/pages/AdminSubCategories";
import AdminTags from "../../admin/features/tags/pages/AdminTags";
import AdminModeration from "../../admin/features/moderation/pages/AdminModeration";
import AdminAnalytics from "../../admin/features/analytics/pages/AdminAnalytics";

import AdminNotFoundPage from "../../admin/pages/AdminNotFoundPage";


function AdminProtectedRoute({ children }) {
  // Aucune session : refus immédiat, sans appel serveur
  const [status, setStatus] = useState(() =>
    getStoredUser() ? "loading" : "denied"
  );

  useEffect(() => {
    if (status !== "loading") return;

    let cancelled = false;

    /*
     * Le JWT ne contient que l'id utilisateur : le rôle est
     * vérifié côté serveur via /auth/me.
     */
    api
      .get("/auth/me")
      .then(({ data }) => {
        if (cancelled) return;

        setStatus(
          data?.user?.role?.nom === "admin" ? "allowed" : "forbidden"
        );
      })
      .catch((error) => {
        if (cancelled) return;

        // Session expirée ou invalide
        if (error?.response?.status === 401) {
          clearStoredSession();
        }

        setStatus("denied");
      });

    return () => {
      cancelled = true;
    };
  }, [status]);

  if (status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm font-bold text-text">Vérification des droits…</p>
      </main>
    );
  }

  // Connecté mais pas administrateur : retour à l'application
  if (status === "forbidden") {
    return <Navigate to="/" replace />;
  }

  if (status === "denied") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}


function AdminRoutes() {
  return (
    <Routes>

      {/* ======================================================
          CONNEXION ADMIN
          ====================================================== */}

      <Route
        path="login"
        element={<AdminLoginPage />}
      />


      {/* ======================================================
          ESPACE ADMIN
          ====================================================== */}

      <Route
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >

        {/* /admin */}
        <Route
          index
          element={<AdminDashboard />}
        />

        {/* /admin/dashboard */}
        <Route
          path="dashboard"
          element={<AdminDashboard />}
        />

        {/* /admin/users */}
        <Route
          path="users"
          element={<AdminUsers />}
        />

        {/* /admin/articles */}
        <Route
          path="articles"
          element={<AdminArticles />}
        />

        {/* /admin/reports */}
        <Route
          path="reports"
          element={<AdminReports />}
        />

        {/* /admin/categories */}
        <Route
          path="categories"
          element={<AdminCategories />}
        />

        {/* /admin/subcategories */}
        <Route
          path="subcategories"
          element={<AdminSubCategories />}
        />

        {/* /admin/tags */}
        <Route
          path="tags"
          element={<AdminTags />}
        />

        {/* /admin/moderation */}
        <Route
          path="moderation"
          element={<AdminModeration />}
        />

        {/* /admin/analytics */}
        <Route
          path="analytics"
          element={<AdminAnalytics />}
        />

        {/* Vraie route inexistante */}
        <Route
          path="*"
          element={<AdminNotFoundPage />}
        />

      </Route>

    </Routes>
  );
}

export default AdminRoutes;