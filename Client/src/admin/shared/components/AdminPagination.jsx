function AdminPagination({
    page = 1,
    totalPages = 1,
    onPageChange,
  }) {
    const currentPage = Math.max(Number(page) || 1, 1);
    const pages = Math.max(Number(totalPages) || 1, 1);
  
    if (pages <= 1) {
      return null;
    }
  
    const goToPage = (nextPage) => {
      if (nextPage < 1 || nextPage > pages || nextPage === currentPage) {
        return;
      }
  
      onPageChange?.(nextPage);
    };
  
    const getPages = () => {
      if (pages <= 5) {
        return Array.from({ length: pages }, (_, index) => index + 1);
      }
  
      if (currentPage <= 3) {
        return [1, 2, 3, 4, "...", pages];
      }
  
      if (currentPage >= pages - 2) {
        return [1, "...", pages - 3, pages - 2, pages - 1, pages];
      }
  
      return [
        1,
        "...",
        currentPage - 1,
        currentPage,
        currentPage + 1,
        "...",
        pages,
      ];
    };
  
    return (
      <nav
        className="mt-6 flex flex-wrap items-center justify-center gap-2"
        aria-label="Pagination"
      >
        <button
          type="button"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          className="rounded-xl border-2 border-text bg-white px-3 py-2 text-sm font-bold text-text transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          Précédent
        </button>
  
        <div className="flex flex-wrap items-center justify-center gap-2">
          {getPages().map((item, index) => {
            if (item === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-1 text-sm font-bold text-muted"
                >
                  …
                </span>
              );
            }
  
            const isActive = item === currentPage;
  
            return (
              <button
                key={item}
                type="button"
                onClick={() => goToPage(item)}
                aria-current={isActive ? "page" : undefined}
                className={[
                  "flex h-10 min-w-10 items-center justify-center rounded-xl border-2 border-text px-3 text-sm font-bold transition",
                  isActive
                    ? "bg-jaune shadow-[2px_2px_0_rgba(14,11,31,0.8)]"
                    : "bg-white hover:bg-background",
                ].join(" ")}
              >
                {item}
              </button>
            );
          })}
        </div>
  
        <button
          type="button"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === pages}
          className="rounded-xl border-2 border-text bg-white px-3 py-2 text-sm font-bold text-text transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          Suivant
        </button>
      </nav>
    );
  }
  
  export default AdminPagination;