import { describe, expect, test } from "vitest";
import { buildDashboard, position, type DashboardRow } from "./dashboard";

const today = "2026-12-28";
const KL = "Asia/Kuala_Lumpur";

function row(change: Partial<DashboardRow>): DashboardRow {
  const status = change.status ?? "no_response";
  return {
    id: change.company ?? "Acme",
    company: "Acme",
    position: "Intern",
    date_applied: "2026-12-20",
    status,
    interview_date: null,
    follow_up_date: null,
    follow_ups: [],
    status_history: [{ status, changed_at: "2026-12-20T02:00:00Z" }],
    ...change,
  };
}
const build = (...rows: DashboardRow[]) => buildDashboard(rows, today, KL);
const replied = (on: string, status: DashboardRow["status"] = "got_response") => ({
  status,
  status_history: [
    { status: "no_response" as const, changed_at: "2026-12-20T02:00:00Z" },
    { status, changed_at: on },
  ],
});

describe("numbers", () => {
  test("no applications shows a dash, not 0%", () => {
    expect(build()).toMatchObject({ total: 0, responseRate: "-", title: "No applications yet" });
  });

  test("response rate counts every status except No Response", () => {
    const d = build(row({}), row({ status: "got_response" }), row({ status: "declined" }));
    expect(d.responseRate).toBe("67%");
    expect(d.counts).toEqual({ no_response: 1, got_response: 1, declined: 1, accepted: 0 });
  });
});

describe("follow-ups", () => {
  const old = { date_applied: "2026-11-20" };
  const sent = (...dates: string[]) => ({ follow_ups: dates.map((sent_on) => ({ sent_on })) });

  test("a quiet application offers to write one", () => {
    expect(build(row(old)).attention[0]).toMatchObject({ writeFollowUp: true });
  });

  test("after sending one, it is left alone for 7 days", () => {
    const d = build(row({ ...old, ...sent("2026-12-22"), follow_up_date: "2026-12-20" }));
    expect(d.attention).toHaveLength(0);
    expect(d.others[0].notes).toEqual(["Waiting 38 days", "Followed up 6 days ago"]);
  });

  test("then it asks for one more", () => {
    const d = build(row({ ...old, ...sent("2026-12-21") }));
    expect(d.title).toBe("Follow up with Acme once more");
    expect(d.attention[0]).toMatchObject({ notes: ["Follow up once more"], writeFollowUp: true });
  });

  test("after two it stops asking", () => {
    const d = build(row({ ...old, ...sent("2026-12-01", "2026-12-10") }));
    expect(d.attention).toHaveLength(0);
    expect(d.others[0].notes).toEqual(["Waiting 38 days", "No reply to 2 follow-ups"]);
  });

  test("a new follow-up date after the last one still counts", () => {
    const d = build(row({ ...old, ...sent("2026-12-25"), follow_up_date: today }));
    expect(d.attention[0]).toMatchObject({ notes: ["Follow up today"], writeFollowUp: false });
  });

  test("no email is offered once they replied", () => {
    const d = build(row({ ...replied("2026-12-21T02:00:00Z"), follow_up_date: today }));
    expect(d.attention[0]).toMatchObject({ notes: ["Follow up today"], writeFollowUp: false });
  });
});

describe("needs attention", () => {
  test("quiet starts after 14 days, not on day 14", () => {
    expect(build(row({ date_applied: "2026-12-14" })).attention).toHaveLength(0);
    const d = build(row({ date_applied: "2026-12-13" }));
    expect(d.attention[0].notes).toEqual(["Quiet for 15 days"]);
    expect(d.title).toBe("Acme has been quiet for 15 days");
  });

  test("follow-up: today and late count, future does not", () => {
    expect(build(row({ follow_up_date: "2026-12-29" })).attention).toHaveLength(0);
    expect(build(row({ follow_up_date: today })).attention[0].notes).toEqual(["Follow up today"]);
    expect(build(row({ follow_up_date: "2026-12-27" })).attention[0].notes).toEqual([
      "Follow-up 1 day late",
    ]);
  });

  test("interview: today and later count, past does not", () => {
    expect(build(row({ interview_date: "2026-12-27" })).attention).toHaveLength(0);
    expect(build(row({ interview_date: today })).attention[0].notes).toEqual(["Interview today"]);
    expect(build(row({ interview_date: "2026-12-29" })).title).toBe("Interview with Acme tomorrow");
  });

  test.each(["declined", "accepted"] as const)("%s never needs attention", (status) => {
    const d = build(
      row({ status, date_applied: "2026-10-01", interview_date: today, follow_up_date: today }),
    );
    expect(d.attention).toHaveLength(0);
    expect(d.others[0].interview).toBeNull();
  });

  test("order: soonest interview, latest follow-up, longest quiet", () => {
    const d = build(
      row({ company: "Quiet 20", date_applied: "2026-12-08" }),
      row({ company: "Quiet 30", date_applied: "2026-11-28" }),
      row({ company: "Late 1", follow_up_date: "2026-12-27" }),
      row({ company: "Late 3", follow_up_date: "2026-12-25" }),
      row({ company: "Interview 5", interview_date: "2027-01-02" }),
      row({ company: "Interview 1", interview_date: "2026-12-29" }),
    );
    expect(d.attention.map((l) => l.company)).toEqual([
      "Interview 1",
      "Interview 5",
      "Late 3",
      "Late 1",
      "Quiet 30",
      "Quiet 20",
    ]);
  });

  test("shows every reason", () => {
    const d = build(row({ date_applied: "2026-12-01", follow_up_date: today }));
    expect(d.attention[0].notes).toEqual(["Follow up today", "Quiet for 27 days"]);
  });
});

describe("lines", () => {
  test("without a reply the line reaches today", () => {
    expect(build(row({})).others[0]).toMatchObject({ end: today, notes: ["Waiting 8 days"] });
    expect(build(row({ date_applied: today })).others[0].notes).toEqual(["Sent today"]);
  });

  test("with a reply the line ends on that day, in your time zone", () => {
    const line = build(row(replied("2026-12-24T17:00:00Z"))).others[0];
    expect(line).toMatchObject({ end: "2026-12-25", notes: ["Replied after 5 days"] });
  });

  test("a reply that came before it was added here has no made-up date", () => {
    const line = build(row({ status: "accepted" })).others[0];
    expect(line).toMatchObject({ end: "2026-12-20", notes: ["Accepted"] });
  });

  test("a line never runs backwards", () => {
    const line = build(row({ date_applied: "2026-12-29", ...replied("2026-12-28T02:00:00Z") }))
      .others[0];
    expect(line).toMatchObject({ end: "2026-12-29", notes: ["Replied the same day"] });
  });
});

describe("axis", () => {
  test("has room even with nothing old on it", () => {
    const { axis } = build(row({ date_applied: today }));
    expect(axis).toMatchObject({ from: "2026-12-14", to: today });
    expect(position(today, axis)).toBe(96);
    expect(position("2026-12-14", axis)).toBe(4);
    expect(position("2026-12-21", axis)).toBe(50);
  });

  test("one very old or far away date cannot squash everything", () => {
    const { axis } = build(
      row({ date_applied: "2020-01-01" }),
      row({ interview_date: "2099-01-01" }),
    );
    expect(axis).toMatchObject({ from: "2026-07-01", to: "2027-02-26" });
    expect(position("2020-01-01", axis)).toBe(4);
    expect(position("2099-01-01", axis)).toBe(96);
    expect(axis.ticks.length).toBeLessThanOrEqual(4);
  });
});
