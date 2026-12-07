// web/src/pages/admin/AdminUsers.jsx
import { useState } from "react";
import Pagination from "../../components/Pagination";
import { useAdminUsers, useUpdateUser } from "../../hooks/useAdmin";
import useAuth from "../../hooks/useAuth";
import { formatDateTime } from "../../lib/format";

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [search, setSearch] = useState(""); // what is typed in the box
  const [query, setQuery] = useState(""); // what was searched for
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error } = useAdminUsers({ query, page });
  const update = useUpdateUser();

  function handleSearch(event) {
    event.preventDefault();
    setQuery(search.trim());
    setPage(1);
  }

  const actionButton =
    "rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div>
      <form onSubmit={handleSearch} className="mb-4 flex gap-2" role="search">
        <label htmlFor="user-search" className="sr-only">
          Search users by name or email
        </label>
        <input
          id="user-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
          className="w-full max-w-sm rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500"
        />
        <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">
          Search
        </button>
      </form>

      {isPending && <p role="status" className="text-zinc-400">Loading users…</p>}
      {isError && <p role="alert" className="text-red-400">{error.message}</p>}

      {data && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#18181B]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <caption className="sr-only">Users</caption>
              <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th scope="col" className="px-4 py-3">User</th>
                  <th scope="col" className="px-4 py-3">Role</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Scans</th>
                  <th scope="col" className="px-4 py-3">Last sign-in</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((person) => {
                  const isMe = person.id === me?.id;
                  return (
                    <tr key={person.id} className="border-b border-zinc-800 last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium text-white">{person.name}</p>
                        <p className="text-xs text-zinc-400">{person.email}</p>
                      </td>
                      <td className="px-4 py-3 capitalize text-zinc-300">{person.role}</td>
                      <td className="px-4 py-3">
                        <span className={person.is_active ? "text-green-400" : "text-red-400"}>
                          {person.is_active ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-zinc-300">{person.scan_count}</td>
                      <td className="px-4 py-3 text-zinc-400">{formatDateTime(person.last_login_at)}</td>
                      <td className="px-4 py-3">
                        {isMe ? (
                          <p className="text-right text-xs text-zinc-500">This is you</p>
                        ) : (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              disabled={update.isPending}
                              onClick={() => update.mutate({ id: person.id, changes: { is_active: !person.is_active } })}
                              aria-label={`${person.is_active ? "Disable" : "Enable"} ${person.name}`}
                              className={actionButton}
                            >
                              {person.is_active ? "Disable" : "Enable"}
                            </button>
                            <button
                              type="button"
                              disabled={update.isPending}
                              onClick={() =>
                                update.mutate({ id: person.id, changes: { role: person.role === "admin" ? "user" : "admin" } })
                              }
                              aria-label={`${person.role === "admin" ? "Make user" : "Make admin"}: ${person.name}`}
                              className={actionButton}
                            >
                              {person.role === "admin" ? "Make user" : "Make admin"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {data.items.length === 0 && <p className="mt-4 text-sm text-zinc-400">No users match this search.</p>}
          {update.isError && <p role="alert" className="mt-3 text-sm text-red-400">{update.error.message}</p>}

          <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
