import { Routes, Route } from "react-router-dom";

import AdminLayout from "../../admin/layout/AdminLayout";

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

function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />

        <Route path="users" element={<AdminUsers />} />
        <Route path="articles" element={<AdminArticles />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="subcategories" element={<AdminSubCategories />} />
        <Route path="tags" element={<AdminTags />} />
        <Route path="moderation" element={<AdminModeration />} />
        <Route path="analytics" element={<AdminAnalytics />} />

        <Route path="*" element={<AdminNotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default AdminRoutes;