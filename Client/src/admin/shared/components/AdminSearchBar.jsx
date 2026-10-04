function AdminSearchBar({
    value = "",
    onChange,
    onSubmit,
    placeholder = "Rechercher...",
    className = "",
  }) {
    const handleSubmit = (event) => {
      event.preventDefault();
      onSubmit?.(value);
    };
  
    return (
      <form
        onSubmit={handleSubmit}
        className={[
          "flex w-full items-center gap-2 rounded-xl border-2 border-text bg-white p-2",
          className,
        ].join(" ")}
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-text bg-background text-sm font-bold">
          ⌕
        </div>
  
        <input
          type="search"
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-2 text-sm font-medium text-text outline-none placeholder:text-muted"
          aria-label={placeholder}
        />
  
        {value && (
          <button
            type="button"
            onClick={() => onChange?.("")}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-2 border-text text-sm font-bold transition hover:bg-background"
            aria-label="Effacer la recherche"
            title="Effacer"
          >
            ×
          </button>
        )}
  
        {onSubmit && (
          <button
            type="submit"
            className="shrink-0 rounded-lg border-2 border-text bg-jaune px-4 py-2 text-sm font-bold text-text shadow-[2px_2px_0_rgba(14,11,31,0.8)] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            Rechercher
          </button>
        )}
      </form>
    );
  }
  
  export default AdminSearchBar;