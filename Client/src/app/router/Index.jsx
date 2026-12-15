import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import UserRoutes from "./UserRoutes";
import { LoginPromptProvider } from "../providers/LoginPromptProvider";

// Tout l'admin dans un fichier séparé : jamais téléchargé par les utilisateurs
const AdminRoutes = lazy(() => import("./AdminRoutes"));

function AppRouter() {
  return (
    <BrowserRouter>
      <LoginPromptProvider>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminRoutes />
            </Suspense>
          }
        />
        <Route path="/*" element={<UserRoutes />} />
      </Routes>
      </LoginPromptProvider>
    </BrowserRouter>
  );
}

export { AppRouter };