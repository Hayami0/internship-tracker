"use client";

import { useActionState, useState } from "react";
import { formatDate } from "@/lib/dates";
import { MAX_GOAL, parseGoal, thisWeek } from "@/lib/goal";
import { useSaved } from "@/lib/use-saved";
import { saveGoal } from "./actions";

type Props = { goal: number | null; dates: string[]; today: string };

export function WeeklyGoal({ goal: fromPage, dates, today }: Props) {
  const [goal, setGoal] = useSaved(fromPage);
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState(
    async (_previous: { message?: string }, form: FormData) => {
      const result = await saveGoal(form);
      if (!result.message) {
        setGoal(parseGoal(form.get("goal")));
        setEditing(false);
      }
      return result;
    },
    {},
  );
  const { sent, sunday } = thisWeek(dates, today);

  return (
    <section>
      <h2 className="text-2xl font-extrabold">This week</h2>
      {goal !== null && !editing ? (
        <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1">
          <div className="min-w-0 flex-1 basis-72">
            <p className="text-lg">
              <b>
                {sent} of {goal}
              </b>{" "}
              {goal === 1 ? "application" : "applications"} sent.{" "}
              {sent >= goal ? "You reached your goal." : `Until Sunday, ${formatDate(sunday)}.`}
            </p>
            <Progress part={Math.min(1, sent / goal)} />
          </div>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="min-h-11 pt-1 font-bold text-brand-text underline"
          >
            Change goal
          </button>
        </div>
      ) : (
        <form action={action} className="mt-2">
          <label htmlFor="goal" className="text-lg">
            How many applications do you want to send each week?
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              id="goal"
              name="goal"
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_GOAL}
              required
              defaultValue={goal ?? 3}
              aria-describedby="goal-error"
              className="min-h-12 w-24 rounded-lg border-2 border-line bg-paper px-3 pt-1"
            />
            <button
              type="submit"
              disabled={pending}
              className="min-h-12 rounded-full bg-action px-6 pt-1 font-bold text-white disabled:opacity-70"
            >
              {pending ? "Saving…" : "Save goal"}
            </button>
            {goal !== null && (
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="min-h-12 pt-1 font-bold underline"
              >
                Cancel
              </button>
            )}
          </div>
          <p id="goal-error" role="alert" className="mt-2 font-bold text-danger empty:hidden">
            {state.message}
          </p>
        </form>
      )}
    </section>
  );
}

// A line that travels to its last station. The words above say the same.
function Progress({ part }: { part: number }) {
  return (
    <div aria-hidden="true" className="relative my-2 h-6 forced-color-adjust-none">
      <span className="absolute inset-x-0 top-2 h-2 rounded-full bg-line/40" />
      <span
        className="absolute top-2 left-0 h-2 rounded-full bg-action"
        style={{ width: `${part * 100}%` }}
      />
      <span
        className={`absolute top-0 right-0 size-6 rounded-full border-4 ${part === 1 ? "border-action bg-action" : "border-line bg-paper"}`}
      />
    </div>
  );
}
