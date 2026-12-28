"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { StatusChanger } from "@/components/status-changer";
import { isStatus, STATUS_LABELS } from "@/lib/applications";
import { formatDate } from "@/lib/dates";
import { filterApplications, SORTS, type ListRow, type Sort } from "@/lib/list";

const box =
  "mt-1 block min-h-12 w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5 text-base text-ink focus-visible:border-brand-text";

// Remembers a choice in the page address, so Back, reload and links keep it.
function remember(name: "search" | "status" | "sort", value: string) {
  const params = new URLSearchParams(window.location.search);
  if ((params.get(name) ?? "") === value) return;
  if (value) params.set(name, value);
  else params.delete(name);
  const query = params.toString();
  window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
}

export function ApplicationList({ rows }: { rows: ListRow[] }) {
  const params = useSearchParams();
  const statusParam = params.get("status");
  const sortParam = params.get("sort") ?? "";
  const status = isStatus(statusParam) ? statusParam : null;
  const sort: Sort = Object.hasOwn(SORTS, sortParam) ? (sortParam as Sort) : "newest";

  // The search box updates the list on every key, and the address once you pause
  // or leave the box. Some browsers block changing the address too often.
  const savedSearch = params.get("search") ?? "";
  const [search, setSearch] = useState(savedSearch);
  const [lastSaved, setLastSaved] = useState(savedSearch);
  if (savedSearch !== lastSaved) {
    setLastSaved(savedSearch);
    // Emptied from outside, for example by the menu link.
    if (!savedSearch) setSearch("");
  }

  useEffect(() => {
    const timer = setTimeout(() => remember("search", search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const shown = filterApplications(rows, { search, status, sort });
  const filtering = Boolean(search.trim() || status);

  return (
    <>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_12rem_12rem]">
        <div>
          <label htmlFor="search" className="font-bold">
            Search
          </label>
          <input
            id="search"
            type="search"
            placeholder="Company, position or location"
            autoComplete="off"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onBlur={() => remember("search", search.trim())}
            className={`${box} placeholder:text-muted`}
          />
        </div>
        <div className="grid grid-cols-2 gap-4 md:contents">
          <div>
            <label htmlFor="status" className="font-bold">
              Status
            </label>
            <select
              id="status"
              value={status ?? ""}
              onChange={(event) => remember("status", event.target.value)}
              className={box}
            >
              <option value="">All</option>
              {Object.entries(STATUS_LABELS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sort" className="font-bold">
              Sort
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) =>
                remember("sort", event.target.value === "newest" ? "" : event.target.value)
              }
              className={box}
            >
              {Object.entries(SORTS).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 text-muted">
        <p role="status">
          {filtering
            ? `Showing ${shown.length} of ${rows.length}`
            : `${rows.length} ${rows.length === 1 ? "application" : "applications"}`}
        </p>
        {filtering && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              remember("search", "");
              remember("status", "");
            }}
            className="min-h-11 font-bold text-brand-text underline"
          >
            Show all
          </button>
        )}
        {/* A plain link, because this is a file and not a page. */}
        <a
          href="/export"
          className="inline-flex min-h-11 items-center font-bold text-brand-text underline sm:ml-auto"
        >
          Download all as CSV
        </a>
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 max-w-prose text-lg">
          No application matches. Check the spelling, or choose another status.
        </p>
      ) : (
        <ul className="mt-2 divide-y-2 divide-line/30">
          {shown.map((a) => (
            <li
              key={a.id}
              className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-4 md:gap-x-6 md:grid-cols-[minmax(0,1fr)_9rem_12rem]"
            >
              <div className="col-span-2 min-w-0 md:col-span-1">
                {/* The link's ::after covers the row, so the whole row can be tapped. */}
                <Link
                  href={`/applications/${a.id}`}
                  className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 hover:underline"
                >
                  {a.company}
                </Link>
                <p className="text-muted wrap-anywhere">
                  {a.position}
                  {a.location && `, ${a.location}`}
                </p>
              </div>
              <p>
                <span className="text-muted md:sr-only">Applied </span>
                {formatDate(a.date_applied)}
              </p>
              {/* Above the row's link, so it can be tapped on its own. */}
              <div className="relative z-10 justify-self-start">
                <StatusChanger id={a.id} company={a.company} status={a.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
