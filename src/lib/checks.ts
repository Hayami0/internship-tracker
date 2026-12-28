// The boxes to tick before you send an application or accept an offer. The
// database allows the same names (see the add_checks_and_deadline migration).
export const CHECKS = {
  resume: "Resume matched to this job",
  cover_letter: "Cover letter ready",
  course: "The work is related to my course",
  ssm: "Company found in SSM",
  phone: "Official phone number checked",
  no_payment: "No payment asked",
  payment_asked: "They asked for payment",
  allowance: "Allowance confirmed in writing",
  dates: "Start date, end date and working hours known",
  university: "University approval received",
} as const;

export type Check = keyof typeof CHECKS;
export type CheckChange = { check: Check; on: boolean };

export const BEFORE_APPLYING = ["resume", "cover_letter", "course"] as const;
export const SAFETY = ["ssm", "phone", "no_payment"] as const;
export const BEFORE_ACCEPTING = ["allowance", "dates", "university"] as const;

export function isCheck(value: unknown): value is Check {
  return typeof value === "string" && Object.hasOwn(CHECKS, value);
}

const PAYMENT: Check[] = ["no_payment", "payment_asked"];

// The question about payment has one answer, so a new answer replaces the old one.
export function changeCheck(checks: Check[], { check, on }: CheckChange): Check[] {
  const replaced = PAYMENT.includes(check) ? PAYMENT : [check];
  const others = checks.filter((c) => !replaced.includes(c));
  return on ? [...others, check] : others;
}

export function countDone(checks: Check[], of: readonly Check[]): string {
  return `${of.filter((check) => checks.includes(check)).length} of ${of.length} checks done`;
}

export const describeChecks = (checks: Check[]) => checks.map((check) => CHECKS[check]).join("; ");
