import { NavLink, useLocation } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    to: "/admin",
    end: true,
  },
  {
    label: "Utilisateurs",
    to: "/admin/users",
  },
  {
    label: "Articles",
    to: "/admin/articles",
  },
  {
    label: "Signalements",
    to: "/admin/reports",
  },
  {
    label: "Catégories",
    to: "/admin/categories",
  },
  {
    label: "Sous-catégories",
    to: "/admin/subcategories",
  },
  {
    label: "Tags",
    to: "/admin/tags",
  },
  {
    label: "Modération",
    to: "/admin/moderation",
  },
];

function AdminHeader() {
  const location = useLocation();

  const currentPage =
    navigation.find((item) =>
      item.end
        ? location.pathname === item.to
        : location.pathname.startsWith(item.to),
    );

  return (
    <header className="sticky top-0 z-40 border-b-2 border-text bg-white">
      <div className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Administration
          </p>

          <h1 className="truncate font-display text-base font-bold sm:text-lg">
            {currentPage?.label || "Administration"}
          </h1>
        </div>

        <NavLink
          to="/profile"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-text bg-jaune text-sm font-bold shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          aria-label="Profil"
          title="Profil"
        >
          A
        </NavLink>
      </div>
    </header>
  );
}

export default AdminHeader;