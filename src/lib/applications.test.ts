import { describe, expect, test } from "vitest";
import { isId, parseApplication, readForm, type FormValues } from "./applications";

const now = new Date("2026-12-28T10:00:00Z");
const good: FormValues = { company: "Acme", position: "Intern", date_applied: "2026-12-01" };

function errorsFor(change: FormValues) {
  const result = parseApplication({ ...good, ...change }, now);
  return "errors" in result ? result.errors : {};
}
function dataFor(change: FormValues) {
  const result = parseApplication({ ...good, ...change }, now);
  if ("errors" in result) throw new Error(JSON.stringify(result.errors));
  return result.data;
}

test("an ID must have the right shape", () => {
  expect(isId("0b9f2c1e-5d3a-4c6b-8e7f-112233445566")).toBe(true);
  expect(isId("new")).toBe(false);
  expect(isId("0b9f2c1e-5d3a-4c6b-8e7f-112233445566' or 1=1")).toBe(false);
});

describe("readForm", () => {
  test("removes extra spaces and ignores fields that are not ours", () => {
    const form = new FormData();
    form.set("company", "  Acme  ");
    form.set("notes", "one\r\ntwo\0");
    form.set("user_id", "someone-else");
    expect(readForm(form)).toEqual({ company: "Acme", notes: "one\ntwo" });
  });
});

describe("parseApplication", () => {
  test("three fields are enough, and the status starts as No Response", () => {
    expect(dataFor({})).toMatchObject({ company: "Acme", status: "no_response", notes: null });
  });

  test("reports every missing field at once", () => {
    const result = parseApplication({}, now);
    expect("errors" in result && Object.keys(result.errors)).toEqual([
      "company",
      "position",
      "date_applied",
    ]);
  });

  test("empty optional fields are saved as nothing, not as empty text", () => {
    expect(dataFor({ location: "", interview_date: "", work_type: "" })).toMatchObject({
      location: null,
      interview_date: null,
      work_type: null,
    });
  });

  test("date applied: today and tomorrow pass, later does not", () => {
    expect(errorsFor({ date_applied: "2026-12-28" })).toEqual({});
    expect(errorsFor({ date_applied: "2026-12-29" })).toEqual({});
    expect(errorsFor({ date_applied: "2026-12-30" }).date_applied).toMatch(/future/);
    expect(errorsFor({ date_applied: "2026-02-30" }).date_applied).toMatch(/real date/);
  });

  test("an interview can be in the future", () => {
    expect(errorsFor({ interview_date: "2027-03-01" })).toEqual({});
  });

  test("choices must come from the lists", () => {
    expect(errorsFor({ status: "hired" }).status).toBeDefined();
    expect(errorsFor({ status: "toString" }).status).toBeDefined();
    expect(errorsFor({ work_type: "moon" }).work_type).toBeDefined();
  });

  test.each([
    ["https://acme.com/jobs?id=1", "https://acme.com/jobs?id=1"],
    ["acme.com/jobs", "https://acme.com/jobs"],
    ["acme.com:8080/jobs", "https://acme.com:8080/jobs"],
    ["HTTP://acme.com", "HTTP://acme.com"],
  ])("link %s is accepted", (typed, saved) => {
    expect(dataFor({ job_link: typed }).job_link).toBe(saved);
  });

  test.each(["javascript:alert(1)", "JavaScript:alert(1)//a.b", "data:text/html,x", "hello", "not a link.com", "ftp://a.com"])(
    "link %s is refused",
    (typed) => {
      expect(errorsFor({ job_link: typed }).job_link).toBeDefined();
    },
  );

  test("email is checked", () => {
    expect(errorsFor({ contact_email: "hr@acme.com" })).toEqual({});
    expect(errorsFor({ contact_email: "hr at acme" }).contact_email).toBeDefined();
  });

  test("text that is too long says how long it is", () => {
    expect(errorsFor({ company: "a".repeat(121) }).company).toBe(
      "Use 120 characters or fewer. This has 121.",
    );
  });
});
