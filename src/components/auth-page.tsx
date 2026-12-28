import Link from "next/link";
import { LoginStage } from "./login-stage";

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
      <div className="flex flex-col justify-between gap-4 bg-brand px-5 py-6 text-white md:w-3/5 md:gap-8 md:p-14">
        <LoginStage />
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
