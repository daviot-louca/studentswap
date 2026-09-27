import { Routes, Route } from "react-router-dom";

import Login from "../../shared/auth/pages/Login";
import Register from "../../shared/auth/pages/Register";

import UserLayout from "../../user/layout/UserLayout";

import Home from "../../user/features/articles/pages/Home";
import ArticleDetail from "../../user/features/articlesDetails/pages/articleDetail";
import Proposal from "../../user/features/proposals/pages/Proposals";

import Conversations from "../../user/features/conversations/pages/Conversations";
import Conversation from "../../user/features/conversations/pages/Conversation";

import CreationArticle from "../../user/features/ajoutarticles/pages/CreationArticle";

import Onboarding1 from "../../user/features/onboarding/pages/Onboarding1";
import Onboarding2 from "../../user/features/onboarding/pages/Onboarding2";
import Onboarding3 from "../../user/features/onboarding/pages/Onboarding3";

import AccueilProfil from "../../user/features/profile/pages/AccueilProfil";
import ModifierProfil from "../../user/features/profile/pages/ModifierProfil";
import MesFavoris from "../../user/features/favorites/pages/MesFavories";
import MesArticles from "../../user/features/profile/pages/MesArticles";
import MesSignalements from "../../user/features/profile/pages/MesSignalements";
import ModifierArticle from "../../user/features/profile/pages/update/ModifierArticle";
function UserRoutes() {
  return (
    <Routes>
      {/* Pages publiques */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Onboarding */}
      <Route path="/onboarding1" element={<Onboarding1 />} />
      <Route path="/onboarding2" element={<Onboarding2 />} />
      <Route path="/onboarding3" element={<Onboarding3 />} />

      {/* Application utilisateur */}
      <Route element={<UserLayout />}>
        <Route path="/" element={<Home />} />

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
          path="/profile/edit"
          element={<ModifierProfil />}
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
          path="/profile/reports"
          element={<MesSignalements />}
        />

        {/* Articles */}
        <Route

  path="/articles/:id/edit"

  element={<ModifierArticle />}

/>
        <Route
          path="/articles/:id"
          element={<ArticleDetail />}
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
    </Routes>
  );
}

export default UserRoutes;