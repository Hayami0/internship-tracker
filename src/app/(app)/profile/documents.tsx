"use client";

import { useRef, useState, useTransition } from "react";
import { ConfirmButton } from "@/components/confirm-button";
import {
  ACCEPTED_FILES,
  checkSize,
  describeSize,
  DOCUMENTS,
  type DocumentKind,
} from "@/lib/documents";
import { useClock } from "@/lib/use-clock";
import { removeDocument, uploadDocument } from "./actions";

export type SavedDocument = { name: string; size: number; savedAt: string };
type Props = { kind: DocumentKind; saved: SavedDocument | null; serverToday: string };

export function DocumentRow({ kind, saved, serverToday }: Props) {
  const { label } = DOCUMENTS[kind];
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const { timeZone } = useClock(serverToday);
  const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone });

  function send(file: File | undefined) {
    if (!file) return;
    // Say so now, instead of after sending a large file for nothing.
    const sizeError = checkSize(file.size);
    setMessage(sizeError ?? "");
    if (sizeError) return;
    const form = new FormData();
    form.set("file", file);
    startTransition(async () => {
      try {
        setMessage((await uploadDocument(kind, form)).message ?? "");
      } catch {
        setMessage("Could not send the file. Check your internet connection, then try again.");
      }
    });
  }

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line/50 py-5">
      <div className="min-w-0 flex-1 basis-64">
        <h3 className="font-bold">{label}</h3>
        {saved ? (
          <p className="wrap-anywhere text-muted">
            {saved.name} ({describeSize(saved.size)}), saved {day.format(new Date(saved.savedAt))}
          </p>
        ) : (
          <p className="text-muted">Nothing here yet</p>
        )}
        <p role="alert" className="font-bold text-danger empty:hidden">
          {message}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <input
          ref={input}
          type="file"
          accept={ACCEPTED_FILES}
          hidden
          onChange={(event) => {
            send(event.target.files?.[0]);
            event.target.value = ""; // So the same file can be chosen again.
          }}
        />
        {saved && (
          // A plain link, because this is a file and not a page.
          <a
            href={`/documents/${kind}`}
            aria-label={`Download ${label}`}
            className="inline-flex min-h-12 items-center rounded-full bg-action px-5 pt-1 font-bold text-white"
          >
            Download
          </a>
        )}
        <button
          type="button"
          disabled={pending}
          aria-label={pending ? undefined : `${saved ? "Replace" : "Upload"} ${label}`}
          onClick={() => input.current?.click()}
          className="min-h-12 rounded-full border-2 border-line px-5 pt-1 font-bold disabled:opacity-70"
        >
          {pending ? "Saving…" : saved ? "Replace" : "Upload"}
        </button>
        {saved && (
          <ConfirmButton
            button="Delete"
            buttonLabel={`Delete ${label}`}
            title={`Delete ${saved.name}?`}
            confirm="Delete file"
            action={async () => removeDocument(kind)}
          >
            The file will be deleted for good. You cannot undo this.
          </ConfirmButton>
        )}
      </div>
    </li>
  );
}
