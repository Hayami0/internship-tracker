import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

// Decorative lines in the style of the dashboard. Each is [start %, end %].
const LINES = [
  [6, 78],
  [22, 78],
  [12, 46],
  [38, 78],
  [2, 62],
] as const;

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col md:flex-row">
      <div className="flex flex-col justify-between gap-8 bg-brand px-5 py-8 text-white md:w-3/5 md:p-14">
        <p className="text-lg font-bold">Internship tracker</p>
        <div aria-hidden="true" className="space-y-4 md:space-y-8">
          {LINES.map(([start, end], i) => (
            <div key={i} className="relative h-5 md:h-6">
              <span
                className="absolute top-1/2 h-1.5 -translate-y-1/2 bg-white md:h-2.5"
                style={{ left: `${start}%`, width: `${end - start}%`, opacity: end === 78 ? 1 : 0.45 }}
              />
              <span
                className="absolute top-0 aspect-square h-full -translate-x-1/2 rounded-full border-4 border-white bg-brand md:border-[5px]"
                style={{ left: `${end}%`, opacity: end === 78 ? 1 : 0.65 }}
              />
            </div>
          ))}
        </div>
        <h1 className="max-w-[16ch] text-4xl leading-[1.05] font-extrabold text-balance md:text-6xl">
          See who still owes you a reply
        </h1>
      </div>
      <div className="flex flex-1 items-center px-5 py-10 md:p-14">
        <div className="mx-auto w-full max-w-sm">
          <h2 className="mb-6 text-2xl font-extrabold">Log in</h2>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
