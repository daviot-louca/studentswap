function AdminTable({
    columns = [],
    data = [],
    loading = false,
    emptyMessage = "Aucune donnée disponible.",
    rowKey,
    onRowClick,
  }) {
    if (loading) {
      return (
        <div className="overflow-hidden rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
          <div className="flex min-h-52 items-center justify-center p-6">
            <p className="text-sm font-semibold text-muted">
              Chargement...
            </p>
          </div>
        </div>
      );
    }
  
    return (
      <div className="overflow-x-auto rounded-2xl border-2 border-text bg-white shadow-[4px_4px_0_rgba(14,11,31,0.8)]">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-text bg-background">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={[
                    "px-4 py-4 text-left text-xs font-bold uppercase tracking-wide text-text",
                    column.className || "",
                  ].join(" ")}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
  
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="px-4 py-12 text-center"
                >
                  <p className="text-sm font-semibold text-muted">
                    {emptyMessage}
                  </p>
                </td>
              </tr>
            ) : (
              data.map((row, index) => {
                const key =
                  typeof rowKey === "function"
                    ? rowKey(row, index)
                    : row[rowKey] ?? index;
  
                return (
                  <tr
                    key={key}
                    onClick={() => onRowClick?.(row)}
                    className={[
                      "border-b border-text/15 last:border-b-0",
                      onRowClick
                        ? "cursor-pointer transition hover:bg-background"
                        : "",
                    ].join(" ")}
                  >
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={[
                          "px-4 py-4 align-middle text-sm text-text",
                          column.className || "",
                        ].join(" ")}
                      >
                        {typeof column.render === "function"
                          ? column.render(row, index)
                          : row[column.key] ?? "—"}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  }
  
  export default AdminTable;