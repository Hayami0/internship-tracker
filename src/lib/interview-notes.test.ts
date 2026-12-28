import { expect, test } from "vitest";
import { describeNotes, parseNote, readNote } from "./interview-notes";

test("one of the three boxes is enough", () => {
  expect(parseNote({ held_on: "2026-12-20", questions: "", answers: "", improve: "Slow down" })).toEqual({
    data: { held_on: "2026-12-20", questions: null, answers: null, improve: "Slow down" },
  });
});

test.each([
  [{ held_on: "2026-12-20" }, "questions"],
  [{ questions: "Why us?" }, "held_on"],
  [{ held_on: "2026-02-30", questions: "Why us?" }, "held_on"],
  [{ held_on: "2026-12-20", answers: "x".repeat(5001) }, "answers"],
])("refuses %#", (values, field) => {
  const result = parseNote(values);
  expect("errors" in result && Object.keys(result.errors)).toEqual([field]);
});

test("spaces alone are not a note, and other fields are ignored", () => {
  const form = new FormData();
  form.set("questions", "  \r\n ");
  form.set("user_id", "someone-else");
  expect(readNote(form)).toEqual({ questions: "" });
});

test("the backup lists interviews from old to new", () => {
  const note = { questions: null, answers: null, improve: "Practise" };
  expect(
    describeNotes([
      { ...note, held_on: "2026-12-20" },
      { ...note, held_on: "2026-12-10", questions: "Why us?" },
    ]),
  ).toBe(
    "2026-12-10\nQuestions they asked: Why us?\nWhat to improve: Practise\n\n2026-12-20\nWhat to improve: Practise",
  );
});
