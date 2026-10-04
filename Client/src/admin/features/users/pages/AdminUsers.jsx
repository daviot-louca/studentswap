import { useCallback, useEffect, useState } from "react";

import AdminPageHeader from "../../../shared/components/AdminPageHeader";
import AdminSearchBar from "../../../shared/components/AdminSearchBar";
import AdminPagination from "../../../shared/components/AdminPagination";
import AdminConfirmModal from "../../../shared/components/AdminConfirmModal";

import UserTable from "../components/UserTable";
import UserEditModal from "../components/UserEditModal";

import {
  getAdminUsers,
  getAdminUser,
  updateAdminUser,
  deleteAdminUser,
} from "../api/users.api";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [selectedUser, setSelectedUser] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);

  const [deleteUser, setDeleteUser] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminUsers({
        page,
        limit: 20,
        search: search.trim() || undefined,
      });

      setUsers(data?.users || []);

      setPagination(
        data?.pagination || {
          page,
          totalPages: 1,
          total: 0,
        },
      );
    } catch (err) {
      console.error("Erreur utilisateurs admin :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les utilisateurs.",
      );

      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUsers();
  }, [loadUsers]);

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleOpenEdit = async (user) => {
    try {
      setError("");

      const data = await getAdminUser(user.Id_users);

      setSelectedUser(data?.user || data);
      setEditOpen(true);
    } catch (err) {
      console.error("Erreur détail utilisateur :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer les informations de cet utilisateur.",
      );
    }
  };

  const handleCloseEdit = () => {
    if (editLoading) return;

    setEditOpen(false);
    setSelectedUser(null);
  };

  const handleSaveUser = async (id, formData) => {
    try {
      setEditLoading(true);
      setError("");

      /*
       * formData contient maintenant :
       * - prenom
       * - nom
       * - pseudo
       * - email
       * - role
       */
      const data = await updateAdminUser(id, formData);

      const updatedUser = data?.user || data;

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.Id_users === id
            ? {
                ...user,
                ...updatedUser,
              }
            : user,
        ),
      );

      setSelectedUser((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              ...updatedUser,
            }
          : currentUser,
      );

      setEditOpen(false);
      setSelectedUser(null);

      /*
       * Recharge la liste afin d'avoir les données
       * réellement enregistrées en base.
       */
      await loadUsers();
    } catch (err) {
      console.error("Erreur modification utilisateur :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de modifier cet utilisateur.",
      );

      throw err;
    } finally {
      setEditLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteUser) return;

    try {
      setDeleteLoading(true);
      setError("");

      await deleteAdminUser(deleteUser.Id_users);

      setDeleteUser(null);

      if (users.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadUsers();
      }
    } catch (err) {
      console.error("Erreur suppression utilisateur :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de supprimer cet utilisateur.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Utilisateurs"
        description="Gérez les comptes utilisateurs de StudentSwap."
      />

      <div className="mb-5">
        <AdminSearchBar
          value={search}
          onChange={handleSearchChange}
          placeholder="Rechercher un utilisateur..."
        />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border-2 border-text bg-rose-100 p-4 shadow-[4px_4px_0_rgba(14,11,31,0.8)]"
        >
          <p className="text-sm font-semibold text-text">
            {error}
          </p>
        </div>
      )}

      <UserTable
        users={users}
        loading={loading}
        onRowClick={handleOpenEdit}
        onDelete={setDeleteUser}
      />

      {!loading && pagination.totalPages > 1 && (
        <div className="mt-6">
          <AdminPagination
            page={pagination.page || page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <UserEditModal
        key={selectedUser?.Id_users || "no-user"}
        user={selectedUser}
        isOpen={editOpen}
        onClose={handleCloseEdit}
        onSave={handleSaveUser}
        loading={editLoading}
      />

      <AdminConfirmModal
        isOpen={Boolean(deleteUser)}
        title="Supprimer l'utilisateur"
        message={
          deleteUser
            ? `Voulez-vous vraiment supprimer ${
                [deleteUser.prenom, deleteUser.nom]
                  .filter(Boolean)
                  .join(" ") ||
                deleteUser.pseudo ||
                "cet utilisateur"
              } ? Cette action est irréversible.`
            : ""
        }
        confirmLabel="Supprimer"
        cancelLabel="Annuler"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleteLoading) {
            setDeleteUser(null);
          }
        }}
        loading={deleteLoading}
        danger
      />
    </div>
  );
}

export default AdminUsers;