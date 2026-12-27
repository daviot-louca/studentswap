import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PrivateRoute from "./PrivateRoute";
import { useAuth } from "../providers/useAuth";

import Login from "../../user/shared/auth/pages/Login";
import Register from "../../user/shared/auth/pages/Register";

import UserLayout from "../../user/layout/UserLayout";
import PublicOnlyRoute from "./PublicOnlyRoute";

import Home from "../../user/features/articles/pages/Home";

// Pages secondaires : chargées à la demande pour alléger le premier chargement
const ForgotPassword = lazy(() => import("../../user/shared/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../../user/shared/auth/pages/ResetPassword"));
const VerifyEmail = lazy(() => import("../../user/shared/auth/pages/VerifyEmail"));
const LegalPage = lazy(() => import("../../user/shared/legal/LegalPage"));
const ArticleDetail = lazy(() => import("../../user/features/articlesDetails/pages/ArticleDetail.jsx"));
const Proposal = lazy(() => import("../../user/features/proposals/pages/Proposals"));
const ProposalList = lazy(() => import("../../user/features/proposals/pages/ProposalList"));
const Conversations = lazy(() => import("../../user/features/conversations/pages/Conversations"));
const Conversation = lazy(() => import("../../user/features/conversations/pages/Conversation"));
const CreationArticle = lazy(() => import("../../user/features/ajoutarticles/pages/CreationArticle"));
const Onboarding1 = lazy(() => import("../../user/features/onboarding/pages/Onboarding1"));
const Onboarding2 = lazy(() => import("../../user/features/onboarding/pages/Onboarding2"));
const Onboarding3 = lazy(() => import("../../user/features/onboarding/pages/Onboarding3"));
const Onboarding4 = lazy(() => import("../../user/features/onboarding/pages/Onboarding4"));
const AccueilProfil = lazy(() => import("../../user/features/profile/pages/AccueilProfil"));
const ProfilSettings = lazy(() => import("../../user/features/profile/pages/ProfilSettings"));
const Notations = lazy(() => import("../../user/features/profile/pages/Notations"));
const ModifierProfil = lazy(() => import("../../user/features/profile/pages/ModifierProfil"));
const ProfilPublic = lazy(() => import("../../user/features/profile/pages/ProfilPublic"));
const MesFavoris = lazy(() => import("../../user/features/favorites/pages/MesFavories"));
const MesArticles = lazy(() => import("../../user/features/profile/pages/MesArticles"));
const MesSignalements = lazy(() => import("../../user/features/profile/pages/MesSignalements"));
const SignalerArticle = lazy(() => import("../../user/features/profile/pages/SignalerArticle"));
const ModifierArticle = lazy(() => import("../../user/features/profile/pages/update/ModifierArticle"));
const Badges = lazy(() => import("../../user/features/badges/pages/Badges"));
const Recap = lazy(() => import("../../user/features/badges/pages/Recap"));
const Notifications = lazy(() => import("../../user/features/notifications/pages/Notifications"));
const InstallApp = lazy(() => import("../../user/features/profile/pages/InstallApp.jsx"));

// "/" : admin connecté vers l'admin, sinon directement le swipe
function RootRedirect() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Navigate
      to={isAuthenticated && user?.role?.nom === "admin" ? "/admin" : "/home"}
      replace
    />
  );
}

function UserRoutes() {
  return (
    <Suspense fallback={null}>
      <Routes>
        {/* =====================================================
            PAGES PUBLIQUES
            ===================================================== */}

        {/* L'application s'ouvre directement sur le swipe, sans compte */}
        <Route
          path="/"
          element={<RootRedirect />}
        />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/forgot-password"
          element={
            <PublicOnlyRoute>
              <ForgotPassword />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route
          path="/verify-email"
          element={<VerifyEmail />}
        />

        <Route
          path="/legal/:document"
          element={<LegalPage />}
        />


        {/* =====================================================
            ONBOARDING
            ===================================================== */}

        <Route element={<PrivateRoute />}>
        <Route
          path="/onboarding1"
          element={<Onboarding1 />}
        />

        <Route
          path="/onboarding2"
          element={<Onboarding2 />}
        />

        <Route
          path="/onboarding3"
          element={<Onboarding3 />}
        />

        <Route
          path="/onboarding4"
          element={<Onboarding4 />}
        />


        {/* =====================================================
            APPLICATION UTILISATEUR
            ===================================================== */}

        </Route>

        {/* Application : swipe et détail d'un article visibles sans compte */}
        <Route element={<UserLayout />}>
          <Route
            path="/home"
            element={<Home />}
          />
          <Route
            path="/articles/:id"
            element={<ArticleDetail />}
          />

          {/* Le reste demande une connexion (fenêtre de connexion sinon) */}
          <Route element={<PrivateRoute />}>


            {/* Création d'article */}
            <Route
              path="/create"
              element={<CreationArticle />}
            />

            {/* Profil */}
            <Route
              path="/profile"
              element={<AccueilProfil />}
            />

            <Route
              path="/profile/settings"
              element={<ProfilSettings />}
            />

            <Route
              path="/profile/edit"
              element={<ModifierProfil />}
            />

            <Route
              path="/profile/ratings"
              element={<Notations />}
            />

            <Route
              path="/users/:id"
              element={<ProfilPublic />}
            />

            <Route
              path="/users/:id/ratings"
              element={<Notations />}
            />

            <Route
              path="/profile/favorites"
              element={<MesFavoris />}
            />

            <Route
              path="/profile/articles"
              element={<MesArticles />}
            />

            <Route
              path="/profile/badges"
              element={<Badges />}
            />

            <Route
              path="/profile/recap"
              element={<Recap />}
            />

            <Route
              path="/profile/reports"
              element={<MesSignalements />}
            />
            <Route
              path="/install"
              element={<InstallApp />}
            />

            {/* Propositions */}
            <Route
              path="/matchs"
              element={<ProposalList />}
            />

            <Route
              path="/notifications"
              element={<Notifications />}
            />

            {/* Articles */}
            <Route
              path="/articles/:id/report"
              element={<SignalerArticle />}
            />

            <Route
              path="/articles/:id/edit"
              element={<ModifierArticle />}
            />


            <Route
              path="/articles/:id/proposer"
              element={<Proposal />}
            />

            {/* Messages */}
            <Route
              path="/messages"
              element={<Conversations />}
            />

            <Route
              path="/messages/:id"
              element={<Conversation />}
            />


          </Route>
        </Route>

        {/* Page inconnue : connexion, ou accueil si déjà connecté */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Suspense>
  );
}

export default UserRoutes;