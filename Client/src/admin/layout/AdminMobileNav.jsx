import { NavLink } from "react-router-dom";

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

function AdminMobileNav() {
  return (
    <div className="border-b-2 border-text bg-white lg:hidden">
      <nav className="flex gap-2 overflow-x-auto px-4 py-3 sm:px-6">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                "shrink-0 rounded-xl border-2 px-3 py-2 text-xs font-bold transition",
                isActive
                  ? "border-text bg-jaune text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
                  : "border-gray-200 bg-white text-muted",
              ].join(" ")
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default AdminMobileNav;