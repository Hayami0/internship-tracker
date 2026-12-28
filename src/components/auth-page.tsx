import Link from "next/link";
import { Logo } from "./logo";

// Decorative lines in the style of the dashboard. Each is [start %, end %].
const LINES = [
  [6, 78],
  [22, 78],
  [12, 46],
  [38, 78],
  [2, 62],
] as const;

type Props = {
  title: string;
  question: string;
  link: { href: string; text: string };
  children: React.ReactNode;
};

// The page around the login and register forms.
export function AuthPage({ title, question, link, children }: Props) {
  return (
    <main className="flex flex-1 flex-col md:flex-row">
      <div className="flex flex-col justify-between gap-5 bg-brand px-5 py-7 text-white md:w-3/5 md:p-14">
        <Logo />
        <div aria-hidden="true" className="hidden space-y-8 md:block">
          {LINES.map(([start, end], i) => (
            <div key={i} className="relative h-6">
              <span
                className="absolute top-1/2 h-2.5 -translate-y-1/2 bg-white"
                style={{ left: `${start}%`, width: `${end - start}%`, opacity: end === 78 ? 1 : 0.45 }}
              />
              <span
                className="absolute top-0 aspect-square h-full -translate-x-1/2 rounded-full border-[5px] border-white bg-brand"
                style={{ left: `${end}%`, opacity: end === 78 ? 1 : 0.65 }}
              />
            </div>
          ))}
        </div>
        <h1 className="max-w-[16ch] text-3xl leading-[1.05] font-extrabold text-balance md:text-6xl">
          See who still owes you a reply
        </h1>
      </div>
      <div className="flex flex-1 items-center px-5 py-10 md:p-14">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="mb-6 text-2xl font-extrabold">{title}</h2>
          {children}
          <p className="mt-6">
            {question}{" "}
            <Link href={link.href} className="inline-block py-2 font-bold text-brand-text underline">
              {link.text}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
