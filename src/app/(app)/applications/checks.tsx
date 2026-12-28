"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import {
  BEFORE_ACCEPTING,
  BEFORE_APPLYING,
  CHECKS,
  changeCheck,
  type Check,
  type CheckChange,
} from "@/lib/checks";
import { saveChecks, type CheckTarget } from "./check-actions";

const link = "font-bold text-brand-text underline";

const HINTS: Partial<Record<Check, ReactNode>> = {
  cover_letter: (
    <>
      Your saved files are on your{" "}
      <Link href="/profile" className={link}>
        profile
      </Link>
      .
    </>
  ),
  ssm: (
    <>
      SSM is the Companies Commission of Malaysia.{" "}
      <a
        href="https://www.ssm.com.my/Pages/e-Search.aspx"
        target="_blank"
        rel="noopener noreferrer"
        className={link}
      >
        Search on the SSM website
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      . Government offices and universities may not be listed.
    </>
  ),
  phone: "Call the number on the company’s own website, not the one in the message you received.",
};

type Props = {
  target: CheckTarget;
  id: string;
  checks: Check[];
  before: "applying" | "accepting" | null;
};

export function Checks({ target, id, checks, before }: Props) {
  const [shown, setShown] = useState(checks);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const wanted = useRef(checks);

  // Shows a tick at once. Ticks made while saving are sent together afterwards.
  async function save(change: CheckChange) {
    wanted.current = changeCheck(wanted.current, change);
    setShown(wanted.current);
    if (saving) return;

    setSaving(true);
    setMessage("");
    let saved = shown;
    while (wanted.current !== saved) {
      const sending = wanted.current;
      const result = await saveChecks(target, id, sending).catch(() => ({
        message: "Could not save your last ticks. Check your internet connection.",
      }));
      if (result.message) {
        // Take back what was not saved, so the page never promises too much.
        wanted.current = saved;
        setShown(saved);
        setMessage(result.message);
        break;
      }
      saved = sending;
    }
    setSaving(false);
  }

  const boxes = (keys: readonly Check[]) =>
    keys.map((key) => (
      <CheckBox key={key} name={key} on={shown.includes(key)} save={save} />
    ));

  return (
    <>
      <div className="mt-10 grid gap-x-12 gap-y-10 first:mt-0 md:grid-cols-2">
        {before && (
          <section>
            <h2 className="text-xl font-extrabold">Before you {before === "applying" ? "apply" : "accept"}</h2>
            <div className="mt-2">
              {boxes(before === "applying" ? BEFORE_APPLYING : BEFORE_ACCEPTING)}
            </div>
          </section>
        )}
        <section>
          <h2 className="text-xl font-extrabold">Is it safe?</h2>
          <div className="mt-2">{boxes(["ssm", "phone"])}</div>
          <Payment checks={shown} save={save} />
          <p className="mt-4 max-w-prose text-muted">
            These checks help you notice problems. They cannot prove that a company is safe.
          </p>
        </section>
      </div>
      <p role="status" className="mt-2 min-h-6 text-muted">
        {saving && "Saving…"}
      </p>
      <p role="alert" className="font-bold text-danger empty:hidden">
        {message}
      </p>
    </>
  );
}

type Save = (change: CheckChange) => void;

function CheckBox({ name, on, save }: { name: Check; on: boolean; save: Save }) {
  const hint = HINTS[name];
  return (
    <div className="py-1">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-lg">
        <input
          type="checkbox"
          checked={on}
          onChange={(event) => save({ check: name, on: event.target.checked })}
          aria-describedby={hint ? `${name}-hint` : undefined}
          className="size-6 flex-none accent-action"
        />
        <span className="pt-1">{CHECKS[name]}</span>
      </label>
      {hint && (
        <p id={`${name}-hint`} className="ml-9 max-w-prose text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function Payment({ checks, save }: { checks: Check[]; save: Save }) {
  const asked = checks.includes("payment_asked");
  const answers: [label: string, chosen: boolean, change: CheckChange][] = [
    ["No", checks.includes("no_payment"), { check: "no_payment", on: true }],
    ["Yes", asked, { check: "payment_asked", on: true }],
    ["Not sure yet", !asked && !checks.includes("no_payment"), { check: "no_payment", on: false }],
  ];
  return (
    <>
      <fieldset className="mt-3">
        <legend className="text-lg">Did they ask you to pay for anything?</legend>
        <div className="flex flex-wrap gap-x-6">
          {answers.map(([label, chosen, change]) => (
            <label key={label} className="flex min-h-11 cursor-pointer items-center gap-2 text-lg">
              <input
                type="radio"
                name="payment"
                checked={chosen}
                onChange={() => save(change)}
                className="size-6 flex-none accent-action"
              />
              <span className="pt-1">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div role="alert">
        {asked && (
          <div className="mt-3 max-w-prose space-y-2 rounded-lg border-2 border-danger p-4 text-lg">
            <p className="text-xl font-extrabold text-danger">Stop. Do not pay.</p>
            <p>
              Asking you to pay for an internship is a common sign of a scam. Do not send money, bank
              details or a one-time password (OTP or TAC).
            </p>
            <p>
              Already paid or shared them? Call{" "}
              <a href="tel:997" className={link}>
                997
              </a>{" "}
              now. It is the National Scam Response Centre, open 24 hours. Call your bank too.
            </p>
          </div>
        )}
      </div>
    </>
  );
}
