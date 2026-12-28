import Link from "next/link";
import { logOut } from "@/app/login/actions";

const PAGES = [
  { name: "Dashboard", href: "/" },
  { name: "Applications", href: "/applications" },
] as const;

type Props = {
  active?: (typeof PAGES)[number]["name"];
  title?: string; // left out only while loading
  children?: React.ReactNode;
};

// The purple band at the top of every private page. The menu is drawn like
// stations on a line, and the station you are at is filled in.
export function PageHeader({ active, title, children }: Props) {
  return (
    <header className="bg-brand px-5 pt-5 pb-7 text-white md:pb-9 md:px-14">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-start justify-between gap-3">
          <nav aria-label="Main" className="relative flex gap-4 min-[380px]:gap-7 md:gap-14">
            <span aria-hidden="true" className="absolute top-[13px] right-0 left-1 h-1 bg-white" />
            {PAGES.map((page) => (
              <Link
                key={page.name}
                href={page.href}
                aria-current={page.name === active ? "page" : undefined}
                className={`relative flex flex-col gap-2 py-1.5 ${page.name === active ? "font-extrabold" : "font-semibold"}`}
              >
                <span
                  aria-hidden="true"
                  className={`size-[18px] rounded-full border-4 border-white ${page.name === active ? "bg-white" : "bg-brand"}`}
                />
                {page.name}
              </Link>
            ))}
          </nav>
          <form action={logOut}>
            <button
              type="submit"
              className="min-h-11 rounded-full border-2 border-white px-3 pt-1 font-bold whitespace-nowrap min-[380px]:px-4 md:px-5"
            >
              Log out
            </button>
          </form>
        </div>
        {title ? (
          <h1 className="mt-7 max-w-[24ch] text-4xl leading-[1.05] font-extrabold text-balance wrap-anywhere md:mt-9 md:text-5xl">
            {title}
          </h1>
        ) : (
          <div className="mt-7 h-10 md:mt-9 md:h-12" />
        )}
        {children}
      </div>
    </header>
  );
}

export function PageBody({ children }: { children: React.ReactNode }) {
  return (
    <main className="px-5 py-8 md:px-14">
      <div className="mx-auto max-w-6xl">{children}</div>
    </main>
  );
}

export function AddLink() {
  return (
    <Link
      href="/applications/new"
      className="mt-5 inline-flex min-h-12 items-center rounded-full bg-white px-6 pt-1 font-bold text-brand"
    >
      Add application
    </Link>
  );
}
