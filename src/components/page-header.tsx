import Link from "next/link";
import { logOut } from "@/app/login/actions";
import { Logo } from "./logo";

const PAGES = [
  { name: "Dashboard", href: "/" },
  { name: "Applications", href: "/applications" },
  { name: "Profile", href: "/profile" },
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
        {/* On a phone the menu moves to its own row, under the logo. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-4 md:flex-nowrap md:justify-start md:gap-x-14">
          <Link href="/" aria-label="InternLine home" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
          <nav aria-label="Main" className="relative order-last flex gap-5 min-[380px]:gap-7 md:order-none md:gap-14">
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
          <form action={logOut} className="md:ml-auto">
            <button
              type="submit"
              className="min-h-11 rounded-full border-2 border-white px-4 pt-1 font-bold whitespace-nowrap md:px-5"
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
