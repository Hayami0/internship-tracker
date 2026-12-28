import { describe, expect, test } from "vitest";
import { followUpEmail, followUpState } from "./follow-up";

const today = "2026-12-28";
const row = (change = {}) => ({
  date_applied: "2026-12-01",
  status: "no_response" as const,
  follow_up_date: null,
  follow_ups: [] as { sent_on: string }[],
  ...change,
});
const sent = (...dates: string[]) => ({ follow_ups: dates.map((sent_on) => ({ sent_on })) });

describe("when to follow up", () => {
  test("a week after applying, not a day earlier", () => {
    expect(followUpState(row({ date_applied: "2026-12-21" }), today)).toEqual({ step: "ready" });
    expect(followUpState(row({ date_applied: "2026-12-22" }), today)).toEqual({
      step: "wait",
      from: "2026-12-29",
    });
  });

  test("your own earlier follow-up date counts", () => {
    const early = { date_applied: "2026-12-25", follow_up_date: "2026-12-28" };
    expect(followUpState(row(early), today)).toEqual({ step: "ready" });
    expect(followUpState(row({ ...early, follow_up_date: "2027-01-30" }), today)).toEqual({
      step: "wait",
      from: "2027-01-01",
    });
  });

  test("the second one waits 7 days, whatever date you picked", () => {
    expect(followUpState(row(sent("2026-12-21")), today)).toEqual({ step: "ready" });
    expect(
      followUpState(row({ ...sent("2026-12-22"), follow_up_date: "2026-12-10" }), today),
    ).toEqual({ step: "wait", from: "2026-12-29" });
  });

  test("two is enough, and a reply ends it", () => {
    expect(followUpState(row(sent("2026-12-15", "2026-12-08")), today)).toEqual({ step: "done" });
    expect(followUpState(row({ status: "got_response" }), today)).toEqual({ step: "none" });
  });
});

describe("the email", () => {
  const details = {
    company: "Kite Labs",
    position: "Software Engineer Intern",
    date_applied: "2026-12-05",
    contact_name: null,
  };

  test("English, first follow-up", () => {
    const { subject, body } = followUpEmail("en", details, null);
    expect(subject).toBe("Follow-up on my application: Software Engineer Intern");
    expect(body).toContain("Dear Hiring Team,");
    expect(body).toContain(
      "I applied for the Software Engineer Intern position at Kite Labs on 5 December 2026.",
    );
  });

  test("Malay, with a contact name and Malay month", () => {
    const { body } = followUpEmail("ms", { ...details, contact_name: "Puan Aisyah" }, null);
    expect(body).toContain("Kepada Puan Aisyah,");
    expect(body).toContain("jawatan Software Engineer Intern di Kite Labs pada 5 Disember 2026.");
  });

  test.each(["en", "ms"] as const)("the second one (%s) names both dates", (language) => {
    const { body } = followUpEmail(language, details, "2026-12-19");
    expect(body).toContain("19 D");
    expect(body).toContain("5 D");
    expect(body).toMatch(/last follow-up|yang terakhir/);
  });
});
