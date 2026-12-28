import { expect, test } from "vitest";
import {
  BEFORE_APPLYING,
  SAFETY,
  changeCheck,
  countDone,
  describeChecks,
  isCheck,
  type Check,
} from "./checks";

test("ticking and unticking keeps the other boxes", () => {
  expect(changeCheck(["resume"], { check: "ssm", on: true })).toEqual(["resume", "ssm"]);
  expect(changeCheck(["resume", "ssm"], { check: "resume", on: false })).toEqual(["ssm"]);
  expect(changeCheck(["ssm"], { check: "ssm", on: true })).toEqual(["ssm"]);
});

test("the payment question has only one answer", () => {
  const asked = changeCheck(["ssm", "no_payment"], { check: "payment_asked", on: true });
  expect(asked).toEqual(["ssm", "payment_asked"]);
  expect(changeCheck(asked, { check: "no_payment", on: true })).toEqual(["ssm", "no_payment"]);
  expect(changeCheck(asked, { check: "no_payment", on: false })).toEqual(["ssm"]);
});

test("being asked for payment never counts as done", () => {
  const checks: Check[] = ["resume", "ssm", "payment_asked", "allowance"];
  expect(countDone(checks, [...BEFORE_APPLYING, ...SAFETY])).toBe("2 of 6 checks done");
});

test.each(["", "SSM", "toString", null, 1])("%j is not a check", (value) => {
  expect(isCheck(value)).toBe(false);
});

test("writes them out for the backup", () => {
  expect(isCheck("ssm")).toBe(true);
  expect(describeChecks(["ssm", "payment_asked"])).toBe("Company found in SSM; They asked for payment");
});
