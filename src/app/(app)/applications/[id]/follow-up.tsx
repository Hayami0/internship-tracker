"use client";

import { useRef, useState, useTransition } from "react";
import type { Application } from "@/lib/applications";
import { formatDate } from "@/lib/dates";
import {
  followUpEmail,
  followUpState,
  lastFollowUp,
  LANGUAGES,
  type Language,
} from "@/lib/follow-up";
import { useClock } from "@/lib/use-clock";
import { removeFollowUp, saveFollowUp } from "../actions";

type Props = {
  application: Application & { follow_ups: { id: string; sent_on: string }[] };
  startOpen: boolean;
  serverToday: string;
};

export function FollowUp({ application, startOpen, serverToday }: Props) {
  const { today } = useClock(serverToday);
  const heading = useRef<HTMLHeadingElement>(null);
  const [open, setOpen] = useState(startOpen);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const sent = application.follow_ups; // oldest first
  const state = followUpState(application, today);
  if (state.step === "none" && sent.length === 0) return null;

  function run(action: () => Promise<{ message?: string }>) {
    startTransition(async () => {
      try {
        const result = await action();
        setMessage(result.message ?? "");
        if (result.message) return;
        setOpen(false);
        // The button that was pressed is gone now, so keep the keyboard here.
        heading.current?.focus();
      } catch {
        setMessage("Could not save. Check your internet connection, then try again.");
      }
    });
  }

  return (
    <section id="follow-up" className="mt-8 scroll-mt-6">
      <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold outline-none">
        Follow-up
      </h2>
      {sent.length > 0 && (
        <ul className="mt-1">
          {sent.map(({ id, sent_on }, i) => (
            <li key={id} className="flex flex-wrap items-center gap-x-4 text-lg">
              {i === 0 ? "First" : "Second"} follow-up sent {formatDate(sent_on)}
              {i === sent.length - 1 && (
                <button
                  type="button"
                  disabled={pending}
                  aria-label={`Undo the follow-up of ${formatDate(sent_on)}`}
                  onClick={() => run(() => removeFollowUp(id))}
                  className="min-h-11 pt-1 text-base font-bold text-brand-text underline disabled:opacity-70"
                >
                  Undo
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {state.step === "wait" && (
        <p className="mt-1 max-w-prose text-lg">
          {sent.length === 0 ? "Give them some time first. " : "No reply yet? "}
          You can follow up {sent.length === 0 ? "" : "once more "}from {formatDate(state.from)}.
        </p>
      )}
      {state.step === "done" && (
        <p className="mt-1 max-w-prose text-lg">
          Two follow-ups are enough. Put your energy into new applications now. If they still
          reply, change the status above.
        </p>
      )}
      {state.step === "ready" &&
        (open ? (
          <Writer
            application={application}
            previous={lastFollowUp(application)}
            pending={pending}
            onSent={() => run(() => saveFollowUp(application.id, today))}
          />
        ) : (
          <>
            <p className="mt-1 max-w-prose text-lg">
              {sent.length === 0
                ? "They have had enough time. A short, polite email can help."
                : "Still no reply. You can write one last time."}
            </p>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="mt-3 min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white"
            >
              Write follow-up
            </button>
          </>
        ))}
      <p role="alert" className="mt-3 font-bold text-danger empty:hidden">
        {message}
      </p>
    </section>
  );
}

type WriterProps = {
  application: Application;
  previous: string | null;
  pending: boolean;
  onSent: () => void;
};

const box = "mt-1 w-full rounded-lg border-2 border-line bg-paper px-3 py-2.5";
const outline = "min-h-12 rounded-full border-2 border-line px-6 pt-1 font-bold";

function Writer({ application, previous, pending, onSent }: WriterProps) {
  const [language, setLanguage] = useState<Language>("en");
  // Your changes are kept per language, so switching back loses nothing.
  const [edits, setEdits] = useState<Partial<Record<Language, { subject: string; body: string }>>>({});
  const [name, setName] = useState("");
  const [nameMissing, setNameMissing] = useState(false);
  const [copied, setCopied] = useState("");
  const nameInput = useRef<HTMLInputElement>(null);
  const email = edits[language] ?? followUpEmail(language, application, previous);

  function edit(change: Partial<typeof email>) {
    setEdits({ ...edits, [language]: { ...email, ...change } });
    setCopied("");
  }

  async function copy(what: "Subject" | "Message") {
    if (what === "Message" && !name.trim()) {
      setNameMissing(true);
      nameInput.current?.focus();
      return;
    }
    const text = what === "Subject" ? email.subject : `${email.body}\n${name.trim()}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(`${what} copied.`);
    } catch {
      setCopied(`Could not copy. Select the ${what.toLowerCase()} and copy it yourself.`);
    }
  }

  return (
    <div className="mt-3 max-w-2xl space-y-4">
      <fieldset className="flex flex-wrap items-center gap-x-5">
        <legend className="sr-only">Language of the email</legend>
        {(Object.keys(LANGUAGES) as Language[]).map((key) => (
          <label key={key} className="inline-flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="language"
              checked={language === key}
              onChange={() => {
                setLanguage(key);
                setCopied("");
              }}
              className="size-5 accent-action"
            />
            {LANGUAGES[key]}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor="email-subject" className="font-bold">
          Subject
        </label>
        <input
          id="email-subject"
          lang={language}
          value={email.subject}
          onChange={(event) => edit({ subject: event.target.value })}
          className={box}
        />
      </div>
      <div>
        <label htmlFor="email-body" className="font-bold">
          Message
        </label>
        <textarea
          id="email-body"
          lang={language}
          rows={13}
          value={email.body}
          onChange={(event) => edit({ body: event.target.value })}
          className={box}
        />
      </div>
      <div>
        <label htmlFor="email-name" className="font-bold">
          Your name
        </label>
        <input
          ref={nameInput}
          id="email-name"
          autoComplete="name"
          value={name}
          aria-invalid={nameMissing || undefined}
          aria-describedby="email-name-hint"
          onChange={(event) => {
            setName(event.target.value);
            setNameMissing(false);
            setCopied("");
          }}
          className={box}
        />
        <p
          id="email-name-hint"
          className={`mt-1 ${nameMissing ? "font-bold text-danger" : "text-muted"}`}
        >
          {nameMissing
            ? "Enter your name first, so they know who is writing."
            : "Added at the end of the message. It is not saved."}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => copy("Subject")} className={outline}>
          Copy subject
        </button>
        <button type="button" onClick={() => copy("Message")} className={outline}>
          Copy message
        </button>
        <p role="status" className="font-bold">
          {copied}
        </p>
      </div>
      <div>
        <p>
          Send it from your own email
          {application.contact_email && (
            <>
              {" "}
              to <b className="wrap-anywhere">{application.contact_email}</b>
            </>
          )}
          . This website never sends anything. Then come back and press the button.
        </p>
        <button
          type="button"
          disabled={pending}
          onClick={onSent}
          className="mt-3 min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
        >
          {pending ? "Saving…" : "I sent it"}
        </button>
      </div>
    </div>
  );
}
