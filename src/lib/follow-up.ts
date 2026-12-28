import type { Application } from "./applications";
import { addDays } from "./dates";

// The rules for following up. The database checks the first two again.
export const MAX_FOLLOW_UPS = 2;
export const FOLLOW_UP_GAP_DAYS = 7;

type FollowUpRow = Pick<Application, "date_applied" | "status" | "follow_up_date"> & {
  follow_ups: { sent_on: string }[];
};

export type FollowUpState =
  | { step: "none" } // they replied, so there is nothing to chase
  | { step: "wait"; from: string } // too early, from this date it is fine
  | { step: "ready" }
  | { step: "done" }; // two were sent, so it is time to move on

export function followUpState(row: FollowUpRow, today: string): FollowUpState {
  if (row.status !== "no_response") return { step: "none" };
  if (row.follow_ups.length >= MAX_FOLLOW_UPS) return { step: "done" };

  const last = lastFollowUp(row);
  let from = addDays(last ?? row.date_applied, FOLLOW_UP_GAP_DAYS);
  // An earlier date that you picked yourself counts for the first follow-up.
  if (!last && row.follow_up_date && row.follow_up_date < from) from = row.follow_up_date;
  return from <= today ? { step: "ready" } : { step: "wait", from };
}

export function lastFollowUp(row: Pick<FollowUpRow, "follow_ups">): string | null {
  return row.follow_ups.reduce<string | null>(
    (last, { sent_on }) => (last && last > sent_on ? last : sent_on),
    null,
  );
}

export type Language = "en" | "ms";
export const LANGUAGES: Record<Language, string> = { en: "English", ms: "Bahasa Melayu" };

type EmailDetails = Pick<Application, "company" | "position" | "date_applied" | "contact_name">;

// A short, polite email to copy. "previous" is the date of the first
// follow-up, when this is the second one. The name is added at the end.
export function followUpEmail(
  language: Language,
  { company, position, date_applied, contact_name }: EmailDetails,
  previous: string | null,
): { subject: string; body: string } {
  const date = (value: string) =>
    new Intl.DateTimeFormat(language === "en" ? "en-GB" : "ms-MY", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));

  if (language === "ms") {
    return {
      subject: `Susulan permohonan: ${position}`,
      body: [
        contact_name ? `Kepada ${contact_name},` : "Tuan/Puan,",
        previous
          ? `Saya telah menghantar e-mel pada ${date(previous)} tentang permohonan saya untuk jawatan ${position} di ${company}, yang dihantar pada ${date(date_applied)}. Saya faham pihak tuan/puan sibuk, jadi ini e-mel susulan saya yang terakhir.`
          : `Saya telah memohon jawatan ${position} di ${company} pada ${date(date_applied)}. Saya masih sangat berminat dan ingin bertanya tentang status permohonan saya.`,
        previous
          ? "Jika jawatan ini masih kosong, saya amat berbesar hati untuk menerima maklum balas."
          : "Jika pihak tuan/puan memerlukan dokumen tambahan, seperti transkrip akademik, saya sedia menghantarnya.",
        "Terima kasih atas masa tuan/puan.",
        "Yang benar,",
      ].join("\n\n"),
    };
  }
  return {
    subject: `Follow-up on my application: ${position}`,
    body: [
      `Dear ${contact_name || "Hiring Team"},`,
      previous
        ? `I wrote to you on ${date(previous)} about my application for the ${position} position at ${company}, which I sent on ${date(date_applied)}. I understand that you are busy, so this is my last follow-up.`
        : `I applied for the ${position} position at ${company} on ${date(date_applied)}. I am still very interested, and I would like to ask if there is any news about my application.`,
      previous
        ? "If the position is still open, I would be very glad to hear from you."
        : "If you need anything else from me, such as my academic transcript, I am happy to send it.",
      "Thank you for your time.",
      "Yours sincerely,",
    ].join("\n\n"),
  };
}
