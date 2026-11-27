import { useEffect, useMemo, useState } from "react";
import "./App.css";

interface User {
  id: number;
  name: string;
  role: string;
  dept: string;
  active: boolean;
}

type SortField = "name" | "role" | "dept" | "active";
type SortDirection = "asc" | "desc";

const users: User[] = [
  {
    id: 1,
    name: "Alice Johnson",
    role: "Engineer",
    dept: "Frontend",
    active: true,
  },
  { id: 2, name: "Bob Smith", role: "Designer", dept: "UX", active: false },
  {
    id: 3,
    name: "Carol White",
    role: "Engineer",
    dept: "Backend",
    active: true,
  },
  { id: 4, name: "David Lee", role: "Manager", dept: "Product", active: true },
  {
    id: 5,
    name: "Eva Martinez",
    role: "Engineer",
    dept: "Frontend",
    active: false,
  },
];

const sortFields: SortField[] = ["name", "role", "dept", "active"];

function getInitialFilters(): {
  search: string;
  activeOnly: boolean;
  sortBy: SortField;
  sortDirection: SortDirection;
} {
  const params = new URLSearchParams(window.location.search);
  const requestedSort = params.get("sort");
  const sortBy = sortFields.find((field) => field === requestedSort) ?? "name";

  return {
    search: params.get("search") ?? "",
    activeOnly: params.get("active") === "1",
    sortBy,
    sortDirection: params.get("direction") === "desc" ? "desc" : "asc",
  };
}

function highlightMatch(name: string, search: string) {
  const query = search.trim();
  if (!query) return name;

  const lowerName = name.toLocaleLowerCase();
  const lowerQuery = query.toLocaleLowerCase();
  const parts = [];
  let start = 0;
  let matchIndex = lowerName.indexOf(lowerQuery, start);

  while (matchIndex !== -1) {
    if (matchIndex > start) parts.push(name.slice(start, matchIndex));
    parts.push(
      <mark key={matchIndex}>
        {name.slice(matchIndex, matchIndex + query.length)}
      </mark>,
    );
    start = matchIndex + query.length;
    matchIndex = lowerName.indexOf(lowerQuery, start);
  }

  if (start === 0) return name;
  if (start < name.length) parts.push(name.slice(start));
  return parts;
}

function App() {
  const [initialFilters] = useState(getInitialFilters);
  const [search, setSearch] = useState(initialFilters.search);
  const [activeOnly, setActiveOnly] = useState(initialFilters.activeOnly);
  const [sortBy, setSortBy] = useState<SortField>(initialFilters.sortBy);
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    initialFilters.sortDirection,
  );

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();

    return users
      .filter((user) => {
        const matchesName = user.name.toLocaleLowerCase().includes(query);
        const matchesStatus = !activeOnly || user.active;
        return matchesName && matchesStatus;
      })
      .sort((first, second) => {
        const firstValue = first[sortBy];
        const secondValue = second[sortBy];
        const comparison =
          typeof firstValue === "string" && typeof secondValue === "string"
            ? firstValue.localeCompare(secondValue)
            : Number(firstValue) - Number(secondValue);

        return comparison === 0
          ? first.id - second.id
          : sortDirection === "asc"
            ? comparison
            : -comparison;
      });
  }, [activeOnly, search, sortBy, sortDirection]);

  useEffect(() => {
    const url = new URL(window.location.href);

    if (search) url.searchParams.set("search", search);
    else url.searchParams.delete("search");

    if (activeOnly) url.searchParams.set("active", "1");
    else url.searchParams.delete("active");

    url.searchParams.set("sort", sortBy);
    url.searchParams.set("direction", sortDirection);
    window.history.replaceState(null, "", url);
  }, [activeOnly, search, sortBy, sortDirection]);

  function handleSort(field: SortField) {
    if (sortBy === field) {
      setSortDirection((direction) => (direction === "asc" ? "desc" : "asc"));
      return;
    }

    setSortBy(field);
    setSortDirection("asc");
  }

  function sortLabel(field: SortField, label: string) {
    const isSorted = sortBy === field;
    const indicator = !isSorted ? "" : sortDirection === "asc" ? " ▲" : " ▼";

    return (
      <button
        className="sort-button"
        type="button"
        onClick={() => handleSort(field)}
        aria-label={`Sort by ${label}${isSorted ? `, ${sortDirection}ending` : ""}`}
      >
        {label}
        <span aria-hidden="true">{indicator}</span>
      </button>
    );
  }

  return (
    <section id="center" aria-labelledby="page-title">
      <h1 id="page-title">Users</h1>
      <div className="table-controls">
        <label className="search-control" htmlFor="search">
          Search by name
          <input
            id="search"
            type="search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        <label className="active-control" htmlFor="active-only">
          <input
            id="active-only"
            type="checkbox"
            checked={activeOnly}
            onChange={(event) => setActiveOnly(event.target.checked)}
          />
          Active users only
        </label>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th scope="col" aria-sort={sortBy === "name" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}>
                {sortLabel("name", "Name")}
              </th>
              <th scope="col" aria-sort={sortBy === "role" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}>
                {sortLabel("role", "Role")}
              </th>
              <th scope="col" aria-sort={sortBy === "dept" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}>
                {sortLabel("dept", "Department")}
              </th>
              <th scope="col" aria-sort={sortBy === "active" ? (sortDirection === "asc" ? "ascending" : "descending") : "none"}>
                {sortLabel("active", "Status")}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>{highlightMatch(user.name, search)}</td>
                <td>{user.role}</td>
                <td>{user.dept}</td>
                <td>
                  <span
                    className={`status-badge ${user.active ? "is-active" : "is-inactive"}`}
                  >
                    {user.active ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td className="empty-state" colSpan={4}>
                  No users match the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;
