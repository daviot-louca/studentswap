import { NavLink } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    to: "/admin",
    icon: "▦",
    end: true,
  },
  {
    label: "Analytics",
    to: "/admin/analytics",
    icon: "◒",
  },
  {
    label: "Utilisateurs",
    to: "/admin/users",
    icon: "◉",
  },
  {
    label: "Articles",
    to: "/admin/articles",
    icon: "□",
  },
  {
    label: "Signalements",
    to: "/admin/reports",
    icon: "!",
  },
  {
    label: "Catégories",
    to: "/admin/categories",
    icon: "◇",
  },
  {
    label: "Sous-catégories",
    to: "/admin/subcategories",
    icon: "◆",
  },
  {
    label: "Tags",
    to: "/admin/tags",
    icon: "#",
  },
  {
    label: "Modération",
    to: "/admin/moderation",
    icon: "✓",
  },
];

function AdminSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r-2 border-text bg-white lg:flex lg:flex-col">
      <div className="border-b-2 border-text px-5 py-6">
        <NavLink to="/admin" className="block">
          <p className="font-display text-lg font-bold tracking-tight">
            StudentSwap
          </p>

          <div className="mt-2 inline-flex rounded-lg border-2 border-text bg-jaune px-2 py-1">
            <span className="text-xs font-bold">
              ADMINISTRATION
            </span>
          </div>
        </NavLink>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto p-4">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              [
                "flex items-center gap-3 rounded-xl border-2 px-3 py-3 text-sm font-bold transition",
                isActive
                  ? "border-text bg-jaune text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)]"
                  : "border-transparent text-muted hover:border-text hover:bg-background hover:text-text",
              ].join(" ")
            }
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border-2 border-current text-xs font-bold">
              {item.icon}
            </span>

            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t-2 border-text p-4">
        <NavLink
          to="/"
          className="flex items-center justify-center rounded-xl border-2 border-text bg-white px-4 py-3 text-sm font-bold shadow-[3px_3px_0_rgba(14,11,31,0.8)] transition hover:bg-background active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          Retour à StudentSwap
        </NavLink>
      </div>
    </aside>
  );
}

export default AdminSidebar;