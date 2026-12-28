import type { Metadata } from "next";
import { logOut } from "@/app/login/actions";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const { count, error } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true });

  return (
    <>
      <header className="bg-brand px-5 pt-5 pb-9 text-white md:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <p className="text-lg font-bold">Internship tracker</p>
            <form action={logOut}>
              <button
                type="submit"
                className="min-h-11 rounded-full border-2 border-white px-5 pt-1 font-bold"
              >
                Log out
              </button>
            </form>
          </div>
          <h1 className="mt-10 max-w-[20ch] text-4xl leading-[1.05] font-extrabold text-balance md:text-5xl">
            {count
              ? `You are tracking ${count} ${count === 1 ? "application" : "applications"}`
              : "No applications yet"}
          </h1>
        </div>
      </header>
      <main className="px-5 py-8 md:px-14">
        <div className="mx-auto max-w-6xl">
        {error ? (
          <p role="alert" className="font-bold text-danger">
            Could not load your applications. Reload the page. If it keeps happening, check that
            the database is not paused in the Supabase dashboard.
          </p>
        ) : (
          <p className="max-w-prose">
            You are logged in and the database is connected. Adding applications comes in the next
            milestone.
          </p>
        )}
        </div>
      </main>
    </>
  );
}
