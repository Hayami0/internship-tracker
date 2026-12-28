"use client";

import { useActionState, useState } from "react";
import { formatDate } from "@/lib/dates";
import { countdown } from "@/lib/deadline";
import { useSaved } from "@/lib/use-saved";
import { saveDeadline } from "./actions";

type Props = { deadline: string | null; today: string };

export function PlacementDeadline({ deadline: fromPage, today }: Props) {
  const [deadline, setDeadline] = useSaved(fromPage);
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(
    async (_previous: { message?: string }, form: FormData) => {
      const result = await saveDeadline(form);
      if (!result.message) {
        setDeadline(form.get("remove") === "yes" ? null : String(form.get("deadline")));
        setEditing(false);
      }
      return result;
    },
    {},
  );

  return (
    <section>
      <h2 className="text-2xl font-extrabold">Placement deadline</h2>
      {deadline !== null && !editing ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
          <p className="min-w-0 flex-1 basis-56 text-lg">
            <b>{countdown(deadline, today)}</b>
            <span className="block text-muted">{formatDate(deadline)}</span>
          </p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-11 pt-1 font-bold text-brand-text underline"
          >
            Change date
          </button>
        </div>
      ) : (
        // A new "key" gives a new form, because React empties the one that was sent.
        <form key={deadline} action={action} className="mt-2">
          <label htmlFor="deadline" className="text-lg">
            When must your university have your placement?
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              id="deadline"
              name="deadline"
              type="date"
              required
              defaultValue={deadline ?? undefined}
              aria-describedby="deadline-error"
              className="min-h-12 rounded-lg border-2 border-line bg-paper px-3 pt-1"
            />
            <button
              type="submit"
              disabled={pending}
              className="min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
            >
              {pending ? "Saving…" : "Save date"}
            </button>
            {deadline !== null && (
              <>
                {/* "formNoValidate", because removing does not need a date. */}
                <button
                  type="submit"
                  name="remove"
                  value="yes"
                  formNoValidate
                  disabled={pending}
                  className="min-h-12 pt-1 font-bold underline"
                >
                  Remove date
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="min-h-12 pt-1 font-bold underline"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
          <p id="deadline-error" role="alert" className="mt-2 font-bold text-danger empty:hidden">
            {state.message}
          </p>
        </form>
      )}
    </section>
  );
}
