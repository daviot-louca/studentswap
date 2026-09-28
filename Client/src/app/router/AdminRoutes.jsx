import { Routes, Route } from "react-router-dom";
import AdminLayout from "../../admin/layout/AdminLayout";

function AdminRoutes() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>

      </Route>
    </Routes>
  );
}

export default AdminRoutes;