import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Heart,
  Plus,
  MessageCircle,
  User,
  LogIn,
  LogOut,
  UserCircle,
  Bell,
  RotateCw,
} from "lucide-react";

import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import ArticleFilters from "../features/articles/components/ArticleFilters";
import QuickFilters from "../features/articles/components/QuickFilters";

import client from "../shared/lib/api";
import { getReferenceData } from "../shared/lib/referenceData";
import { useLoginPrompt } from "../../app/providers/useLoginPrompt";
import { useAuth } from "../../app/providers/useAuth";
import { getSocket } from "../shared/lib/socket";
import { useSocketEvent } from "../shared/hooks/useSocketEvent";
import {
  getStoredCurrentUserId,
} from "../features/conversations/utils/conversations.utils";

const navItems = [
  {
    label: "Swiper",
    desktopLabel: "Découvrir",
    to: "/home",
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
  rayon: "",
  lat: "",
  lng: "",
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
  const navigate = useNavigate();
  const { logout } = useAuth();

  const isHome = location.pathname === "/home";

  const isDetail =
    location.pathname.startsWith("/articles/");

  // Conversation ouverte : plein écran, seule la liste des messages défile
  const isConversation =
    location.pathname.startsWith("/messages/");

  const [filters, setFilters] =
    useState(EMPTY_FILTERS);

  const [isOpen, setIsOpen] =
    useState(false);

  // Recharger le swipe en réaffichant les articles déjà vus
  const [reloadToken, setReloadToken] =
    useState(0);

  const [includeSeen, setIncludeSeen] =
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

  const [unreadNotifications, setUnreadNotifications] =
    useState(0);

  const [unreadMessages, setUnreadMessages] =
    useState(0);

  const [pendingMatchs, setPendingMatchs] =
    useState(0);

  const handleLogout = async () => {
    await logout();

    window.location.href = "/";
  };

  useEffect(() => {
    const loadFilterData = async () => {
      try {
        const {
          categories: categoriesResponse,
          subCategories: subCategoriesResponse,
          etatArticle: etatsResponse,
          typeAnnonce: typesAnnonceResponse,
          regions: regionsResponse,
          villes: villesResponse,
        } = await getReferenceData();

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

  /*
   * Pastilles notifications / messages non lus.
   *
   * Une seule requête légère (/notifications/unread-counts) au lieu des
   * listes complètes, et seulement quand les compteurs peuvent changer :
   * au chargement, en entrant ou sortant des pages notifications et
   * messages, et au retour sur l'onglet (au plus une fois par minute).
   * Les nouveaux messages arrivent en direct par le socket.
   */
  // Visiteur sans compte : pas de pastilles ni de chat
  const { isAuthenticated, requireAuth } = useLoginPrompt();

  const lastCountsLoadRef = useRef(0);
  const previousPathRef = useRef(location.pathname);

  const loadUnreadCounts = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    lastCountsLoadRef.current = Date.now();

    try {
      const response = await client.get(
        "/notifications/unread-counts",
      );

      setUnreadNotifications(
        Number(response.data?.notifications) || 0,
      );
      setUnreadMessages(
        Number(response.data?.messages) || 0,
      );
      setPendingMatchs(
        Number(response.data?.matchs) || 0,
      );
    } catch (error) {
      console.error(
        "Erreur récupération compteurs non lus :",
        error,
      );
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // setState n'a lieu qu'après la réponse réseau (asynchrone)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUnreadCounts();

    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastCountsLoadRef.current > 60 * 1000
      ) {
        loadUnreadCounts();
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [loadUnreadCounts]);

  useEffect(() => {
    const previousPath = previousPathRef.current;
    previousPathRef.current = location.pathname;

    const changesCounts = (path) =>
      path.startsWith("/notifications") ||
      path.startsWith("/messages") ||
      path.startsWith("/matchs");

    if (
      previousPath === location.pathname ||
      (!changesCounts(previousPath) &&
        !changesCounts(location.pathname))
    ) {
      return;
    }

    // La conversation marque ses messages comme lus après son chargement
    const refreshTimer = window.setTimeout(
      loadUnreadCounts,
      location.pathname.startsWith("/messages/")
        ? 400
        : 0,
    );

    return () => {
      window.clearTimeout(refreshTimer);
    };
  }, [location.pathname, loadUnreadCounts]);

  useEffect(() => {
    const socket = isAuthenticated ? getSocket() : null;

    if (!socket) {
      return;
    }

    const handleNewMessage = (payload) => {
      const message =
        payload?.message ?? payload;

      const senderId =
        payload?.senderId ??
        message?.Id_users;

      const currentUserId =
        getStoredCurrentUserId();

      if (
        senderId &&
        currentUserId &&
        String(senderId) ===
        String(currentUserId)
      ) {
        return;
      }

      const conversationId =
        payload?.conversationId ??
        message?.Id_conversations;

      // Conversation ouverte : ses messages sont lus en direct
      if (
        conversationId &&
        location.pathname ===
        `/messages/${conversationId}`
      ) {
        return;
      }

      setUnreadMessages(
        (current) => current + 1,
      );
    };

    socket.on(
      "new_message",
      handleNewMessage,
    );

    return () => {
      socket.off(
        "new_message",
        handleNewMessage,
      );
    };
  }, [location.pathname, isAuthenticated]);

  // Nouvelle notification : la cloche se met à jour sans recharger
  useSocketEvent(
    "notification:new",
    () => {
      setUnreadNotifications(
        (current) => current + 1,
      );
    },
    isAuthenticated,
  );

  // Proposition créée, acceptée, refusée... : compteur des matchs
  useSocketEvent(
    "proposition:updated",
    loadUnreadCounts,
    isAuthenticated,
  );

  // Pastille d'un onglet de la barre de navigation
  const getNavBadge = (to) => {
    if (to === "/messages") {
      return unreadMessages;
    }

    if (to === "/matchs") {
      return pendingMatchs;
    }

    return 0;
  };

  const handleApply = (newFilters) => {
    const nextFilters = {
      ...EMPTY_FILTERS,
      ...(newFilters || {}),
    };

    setFilters(nextFilters);
    setIncludeSeen(false);
    setIsOpen(false);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    setIncludeSeen(false);
    setIsOpen(false);
  };

  const handleReload = () => {
    setIncludeSeen(true);
    setReloadToken((token) => token + 1);
  };

  return (
    <div className="h-dvh overflow-hidden bg-background text-text">
      <div className="mx-auto flex h-dvh w-full flex-col overflow-hidden bg-background md:flex-row">

        <aside className="hidden h-full shrink-0 border-r border-text/10 bg-white md:flex md:w-23 md:flex-col md:items-center md:px-3 md:py-6 lg:w-64 lg:items-stretch lg:px-5">

          <NavLink
            to="/home"
            aria-label="Accueil Swapply"
            className="flex items-center justify-center gap-3 lg:justify-start"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-background p-1.5 ring-1 ring-black/5">
              <img
                src="/images/Mascotte.webp"
                alt=""
                className="h-full w-full object-contain"
              />
            </span>

            <span className="hidden font-display text-sm font-bold lg:block">
              Swapply
            </span>
          </NavLink>

          <div className="mt-10 flex flex-1 flex-col gap-2">

            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={`desktop-${item.to}`}
                  to={item.to}
                  title={item.desktopLabel ?? item.label}
                  className={({ isActive }) =>
                    `group flex min-h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-bold transition lg:justify-start ${item.isCreate
                      ? "border-2 border-text bg-rose text-text shadow-[3px_3px_0_rgba(14,11,31,0.8)]"
                      : isActive
                        ? "bg-bleu text-white shadow-sm"
                        : "text-muted hover:bg-background hover:text-text"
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
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      ) : Icon ? (
                        <span className="relative shrink-0">
                          <Icon
                            size={22}
                            strokeWidth={2}
                          />

                          {getNavBadge(item.to) > 0 && (
                            <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                              {getNavBadge(item.to) >
                                99
                                ? "99+"
                                : getNavBadge(item.to)}
                            </span>
                          )}
                        </span>
                      ) : null}

                      <span className="hidden truncate lg:block">
                        {item.desktopLabel ?? item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}

          </div>

          <div className="flex flex-col gap-2 border-t border-text/10 pt-4">

            <NavLink
              to="/notifications"
              title="Notifications"
              className={({ isActive }) =>
                `group flex min-h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-bold transition lg:justify-start ${isActive
                  ? "bg-background text-text"
                  : "text-muted hover:bg-background hover:text-text"
                }`
              }
            >
              <span className="relative shrink-0">

                <Bell
                  size={22}
                  strokeWidth={2}
                />

                {unreadNotifications > 0 && (
                  <span className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[9px] font-bold text-text">
                    {unreadNotifications >
                      99
                      ? "99+"
                      : unreadNotifications}
                  </span>
                )}

              </span>

              <span className="hidden lg:block">
                Notifications
              </span>
            </NavLink>

            {isAuthenticated ? (<button
              type="button"
              onClick={handleLogout}
              title="Se déconnecter"
              className="flex min-h-12 items-center justify-center gap-3 rounded-2xl px-3 text-sm font-bold text-muted transition hover:bg-red-50 hover:text-red-500 lg:justify-start"
            >
              <LogOut
                size={22}
                strokeWidth={2}
              />

              <span className="hidden lg:block">
                Se déconnecter
              </span>
            </button>) : (
              <NavLink
                to="/login"
                title="Se connecter"
                className="flex min-h-12 items-center justify-center gap-3 rounded-2xl bg-bleu px-3 text-sm font-bold text-white transition hover:opacity-90 lg:justify-start"
              >
                <LogIn size={22} strokeWidth={2} />

                <span className="hidden lg:block">
                  Se connecter
                </span>
              </NavLink>
            )}

          </div>
        </aside>

        <div className="flex min-w-0 min-h-0 flex-1 flex-col">

          {isHome && (
            <header className="sticky top-0 z-40 shrink-0 bg-background/95 px-4 pt-6 backdrop-blur sm:px-5 lg:px-8">

              <div className="flex h-5 items-center justify-between gap-3">

                <NavLink
                  to="/home"
                  aria-label="Accueil Swapply"
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-sm ring-1 ring-black/5 transition hover:scale-[1.02] active:scale-95 md:hidden"
                >
                  <img
                    src="/images/Mascotte.webp"
                    alt="mascotte de l'application"
                    className="h-full w-full object-contain"
                  />
                </NavLink>

                <QuickFilters
                  filters={filters}
                  typesAnnonce={typesAnnonce}
                  onApply={handleApply}
                />

                <div className="mr-3 flex gap-2 md:ml-auto md:mr-0">

                  <div className="relative flex shrink-0 items-center gap-2">

                    <button
                      type="button"
                      onClick={handleReload}
                      aria-label="Recharger les articles, y compris ceux déjà vus"
                      title="Recharger les articles"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-text shadow-sm ring-1 ring-gray-100 transition hover:bg-primary/5 hover:text-primary active:scale-95"
                    >
                      <RotateCw
                        size={19}
                        strokeWidth={2}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setIsOpen(true)
                      }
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

                      <span>
                        Filtres
                      </span>
                    </button>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(
                        "/notifications",
                      )
                    }
                    aria-label="Ouvrir les notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-text shadow-sm ring-1 ring-gray-100 transition hover:bg-primary/5 hover:text-primary active:scale-95"
                  >
                    <Bell
                      size={21}
                      strokeWidth={2}
                    />

                    {unreadNotifications > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 text-[9px] font-bold text-text">
                        {unreadNotifications >
                          9
                          ? "9+"
                          : unreadNotifications}
                      </span>
                    )}

                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!requireAuth()) {
                        return;
                      }

                      setIsProfileMenuOpen(
                        (previous) =>
                          !previous,
                      );
                    }}
                    aria-label="Ouvrir le menu profil"
                    aria-expanded={
                      isProfileMenuOpen
                    }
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
                          setIsProfileMenuOpen(
                            false,
                          )
                        }
                        className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-text transition hover:bg-background"
                      >
                        <User
                          size={18}
                          strokeWidth={2}
                        />

                        <span>
                          Mon profil
                        </span>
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

                        <span>
                          Se déconnecter
                        </span>
                      </button>

                    </div>
                  )}

                </div>
              </div>
            </header>
          )}

          {isHome && isOpen && (
            <ArticleFilters
              isOpen={isOpen}
              onClose={() =>
                setIsOpen(false)
              }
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

          <main
            className={`min-h-0 flex-1 ${isConversation
              ? "flex flex-col overflow-hidden p-0 md:px-6 md:py-5 lg:px-8"
              : `py-5 sm:px-6 lg:px-8 lg:py-7 ${isHome
                ? "overflow-hidden px-4 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-5 [@media(max-height:500px)]:overflow-y-auto"
                : "overflow-y-auto px-3 pb-28 sm:px-5 md:px-7 lg:px-10 lg:pb-10"
              } ${isDetail
                ? "px-0"
                : ""
              }`
              }`}
          >
            <div
              className={
                isHome || isDetail
                  ? "h-full"
                  : isConversation
                    ? "mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col"
                    : "mx-auto min-h-0 w-full max-w-6xl"
              }
            >
              <Suspense fallback={null}>
                <Outlet
                  context={{
                    filters,
                    reloadToken,
                    includeSeen,
                  }}
                />
              </Suspense>
            </div>
          </main>

        </div>
      </div>

      <nav className={`fixed inset-x-0 bottom-0 z-40 h-16 border-t border-gray-100 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(23,25,35,0.06)] backdrop-blur md:hidden ${isConversation ? "hidden" : ""}`}>

        <div className="mx-auto flex max-w-2xl items-end justify-around md:max-w-none md:gap-2">

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex min-w-14 flex-col items-center gap-1 rounded-xl px-2 pt-1 text-[11px] font-medium transition md:min-w-20 md:px-3 md:py-2 ${item.isCreate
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
                      <span className="relative">

                        <Icon
                          size={24}
                          strokeWidth={2}
                        />

                        {getNavBadge(item.to) > 0 && (
                          <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow-sm">
                            {getNavBadge(item.to) >
                              99
                              ? "99+"
                              : getNavBadge(item.to)}
                          </span>
                        )}

                      </span>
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