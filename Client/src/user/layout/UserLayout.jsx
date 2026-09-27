import {
  NavLink,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  Heart,
  Plus,
  MessageCircle,
  User,
  LogOut,
  UserCircle,
} from "lucide-react";

import { useEffect, useState } from "react";

import ArticleFilters from "../features/articles/components/ArticleFilters";

import client from "../../shared/lib/api";

const navItems = [
  {
    label: "Swiper",
    to: "/",
    imgActive: "/images/SVG/iconSwiperBlanc.svg",
    imgNoActive: "/images/SVG/iconSwiperNoir.svg",
  },
  {
    label: "Matchs",
    to: "/matchs",
    icon: Heart,
  },
  {
    label: "Ajouter",
    to: "/create",
    isCreate: true,
    icon: Plus,
  },
  {
    label: "Messages",
    to: "/messages",
    icon: MessageCircle,
  },
  {
    label: "Profil",
    to: "/profile",
    icon: User,
  },
];

const EMPTY_FILTERS = {
  search: "",
  category: "",
  Id_subCategories: "",
  Id_etatArticle: "",
  Id_typeAnnonce: "",
  region: "",
  Id_villes: "",
};

function extractArray(data, possibleKeys = []) {
  if (Array.isArray(data)) {
    return data;
  }

  for (const key of possibleKeys) {
    if (Array.isArray(data?.[key])) {
      return data[key];
    }
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

function UserLayout() {
  const location = useLocation();

  const isHome = location.pathname === "/";

  const isDetail =
    location.pathname.startsWith("/articles/");

  const [filters, setFilters] =
    useState(EMPTY_FILTERS);

  const [isOpen, setIsOpen] =
    useState(false);

  const [categories, setCategories] =
    useState([]);

  const [subCategories, setSubCategories] =
    useState([]);

  const [etatsArticles, setEtatsArticles] =
    useState([]);

  const [typesAnnonce, setTypesAnnonce] =
    useState([]);

  const [regions, setRegions] =
    useState([]);

  const [villes, setVilles] =
    useState([]);

  const [isProfileMenuOpen, setIsProfileMenuOpen] =
    useState(false);

  const handleLogout = () => {
    localStorage.removeItem("studentswap_token");
    localStorage.removeItem("studentswap_user");
    localStorage.removeItem("studentswap_auth");

    window.location.href = "/login";
  };

  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const responses = await Promise.all([
          client.get("/categories"),
          client.get("/subCategories"),
          client.get("/etatArticle"),
          client.get("/typeAnnonce"),
          client.get("/regions"),
          client.get("/villes"),
        ]);

        const [
          categoriesResponse,
          subCategoriesResponse,
          etatsResponse,
          typesAnnonceResponse,
          regionsResponse,
          villesResponse,
        ] = responses;

        const categoriesData =
          extractArray(
            categoriesResponse.data,
            [
              "categories",
              "category",
              "Categories",
            ],
          );

        const subCategoriesData =
          extractArray(
            subCategoriesResponse.data,
            [
              "subCategories",
              "subcategories",
              "subCategory",
              "SubCategories",
            ],
          );

        const etatsData =
          extractArray(
            etatsResponse.data,
            [
              "etatsArticles",
              "etats",
              "etatArticles",
              "etatArticle",
              "EtatsArticles",
            ],
          );

        const typesAnnonceData =
          extractArray(
            typesAnnonceResponse.data,
            [
              "typesAnnonce",
              "typeAnnonces",
              "typeAnnonce",
              "types",
              "TypesAnnonce",
            ],
          );

        const regionsData =
          extractArray(
            regionsResponse.data,
            [
              "regions",
              "region",
              "Regions",
            ],
          );

        const villesData =
          extractArray(
            villesResponse.data,
            [
              "villes",
              "cities",
              "ville",
              "Villes",
            ],
          );

        console.log(
          "Données filtres - catégories :",
          categoriesData,
        );

        console.log(
          "Données filtres - sous-catégories :",
          subCategoriesData,
        );

        console.log(
          "Données filtres - états :",
          etatsData,
        );

        console.log(
          "Données filtres - types d'annonce :",
          typesAnnonceData,
        );

        console.log(
          "Données filtres - régions :",
          regionsData,
        );

        console.log(
          "Données filtres - villes :",
          villesData,
        );

        setCategories(categoriesData);
        setSubCategories(subCategoriesData);
        setEtatsArticles(etatsData);
        setTypesAnnonce(typesAnnonceData);
        setRegions(regionsData);
        setVilles(villesData);
      } catch (requestError) {
        console.error(
          "Erreur récupération des données des filtres :",
          requestError,
        );
      }
    };

    loadFilterData();
  }, []);

  const handleApply = (newFilters) => {
    const nextFilters = {
      ...EMPTY_FILTERS,
      ...(newFilters || {}),
    };

    setFilters(nextFilters);
    setIsOpen(false);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    setIsOpen(false);
  };

  return (
    <div className="h-screen overflow-hidden bg-background text-text">
      <div className="mx-auto flex h-screen w-full max-w-2xl flex-col overflow-hidden bg-background">

        {/* Header */}
        {isHome && (
          <header className="sticky top-0 z-40 shrink-0 bg-background/95 px-4 pt-6 backdrop-blur sm:px-5">
            <div className="flex h-5 items-center justify-between gap-3">

              <NavLink
                to="/"
                aria-label="Accueil StudentSwap"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-sm ring-1 ring-black/5 transition hover:scale-[1.02] active:scale-95"
              >
                <img
                  src="/images/Mascotte.webp"
                  alt="mascotte de l'application"
                  className="h-full w-full object-contain"
                />
              </NavLink>

              <div className="mr-3 flex gap-2">

                <div className="relative flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label="Ouvrir les filtres"
                    className="flex h-10 items-center gap-2 rounded-full bg-white px-3 text-sm font-semibold text-text shadow-sm ring-1 ring-gray-100 transition hover:bg-primary/5 hover:text-primary active:scale-95"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        d="M4 6h16M7 12h10M10 18h4"
                      />
                    </svg>

                    <span>Filtres</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIsProfileMenuOpen(
                      (previous) => !previous,
                    )
                  }
                  aria-label="Ouvrir le menu profil"
                  aria-expanded={isProfileMenuOpen}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-text shadow-sm ring-1 ring-gray-100 transition hover:bg-primary/5 hover:text-primary active:scale-95"
                >
                  <UserCircle
                    size={23}
                    strokeWidth={2}
                  />
                </button>

                {isProfileMenuOpen && (
                  <div className="absolute right-0 top-12 z-50 w-44 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_8px_30px_rgba(23,25,35,0.15)] ring-1 ring-black/5">

                    <NavLink
                      to="/profile"
                      onClick={() =>
                        setIsProfileMenuOpen(false)
                      }
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-text transition hover:bg-background"
                    >
                      <User
                        size={18}
                        strokeWidth={2}
                      />

                      <span>Mon profil</span>
                    </NavLink>

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-text transition hover:bg-background"
                    >
                      <LogOut
                        size={18}
                        strokeWidth={2}
                      />

                      <span>Se déconnecter</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        {/* Filtres */}
        {isHome && isOpen && (
          <ArticleFilters
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            onApply={handleApply}
            onReset={handleReset}
            initialFilters={filters}
            categories={categories}
            subCategories={subCategories}
            etatsArticles={etatsArticles}
            typesAnnonce={typesAnnonce}
            regions={regions}
            villes={villes}
          />
        )}

        {/* Contenu de la page */}
        <main
          className={`min-h-0 flex-1 py-5 sm:px-6 ${
            isHome
              ? "overflow-hidden px-4"
              : "overflow-y-auto"
          } ${isDetail ? "px-0" : ""}`}
        >
          <Outlet context={{ filters }} />
        </main>
      </div>

      {/* Navbar */}
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-100 bg-white px-2 shadow-[0_-8px_30px_rgba(23,25,35,0.06)] backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-end justify-around">

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 pt-1 text-[11px] font-medium transition ${
                    item.isCreate
                      ? "border-2 border-black bg-rose p-0 text-black"
                      : isActive
                        ? "border-2 border-black bg-bleu p-0 text-white"
                        : "text-muted"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.imgActive &&
                    item.imgNoActive ? (
                      <img
                        src={
                          isActive
                            ? item.imgActive
                            : item.imgNoActive
                        }
                        alt="test"
                        className="h-6 w-6 object-contain"
                      />
                    ) : Icon ? (
                      <Icon
                        size={24}
                        strokeWidth={2}
                      />
                    ) : null}

                    <span className="font-bold">
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default UserLayout;