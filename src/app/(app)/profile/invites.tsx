"use client";

import { useActionState, useState } from "react";
import type { Invite } from "@/lib/database.types";
import { useClock } from "@/lib/use-clock";
import { makeInvite } from "./actions";

type State = { code?: string; message?: string };

// Only the owner of the website gets this section.
export function Invites({ invites, serverNow }: { invites: Invite[]; serverNow: string }) {
  const [state, action, pending] = useActionState<State>(async () => makeInvite(), {});
  const [copied, setCopied] = useState("");
  const { timeZone } = useClock(serverNow.slice(0, 10));
  const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });
  const day = (moment: string) => format.format(new Date(moment));

  async function copy(code: string) {
    const text = `Register on InternLine: ${location.origin}/register\nYour invite code: ${code}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(code);
    } catch {
      setCopied("");
      window.prompt("Copy this message:", text);
    }
  }

  return (
    <section className="mt-12">
      <h2 className="text-xl font-extrabold">Invite a friend</h2>
      <p className="max-w-prose text-muted">
        Only you see this section. Each code lets one person register, within 7 days. They get their
        own empty list and cannot see yours.
      </p>
      <form action={action} className="mt-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
        >
          {pending ? "Making a code…" : "Make a code"}
        </button>
      </form>
      <p role="alert" className="mt-3 font-bold text-danger empty:hidden">
        {state.message}
      </p>
      <div role="status">
        {state.code && (
          <div className="mt-5 max-w-xl rounded-2xl border-2 border-line p-5">
            <p className="text-2xl font-extrabold tracking-wide sm:text-3xl">{state.code}</p>
            <p className="mt-1 text-muted">Copy it now. It is not shown again.</p>
            <button
              type="button"
              onClick={() => copy(state.code!)}
              className="mt-3 min-h-12 rounded-full border-2 border-line px-6 pt-1 font-bold"
            >
              {copied === state.code ? "Copied" : "Copy message for your friend"}
            </button>
          </div>
        )}
      </div>
      {invites.length > 0 && (
        <ul className="mt-6 max-w-xl">
          {invites.map((invite) => (
            <li
              key={invite.created_at}
              className="flex flex-wrap justify-between gap-x-6 border-b border-line/50 py-3"
            >
              <span>Made {day(invite.created_at)}</span>
              <span className="wrap-anywhere text-muted">
                {invite.used_at
                  ? `Used by ${invite.used_email ?? "someone"}`
                  : invite.expires_at <= serverNow
                    ? "Too old, never used"
                    : `Not used yet, works until ${day(invite.expires_at)}`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
