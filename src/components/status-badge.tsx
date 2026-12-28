import type { ApplicationStatus } from "@/lib/database.types";
import { STATUS_LABELS } from "@/lib/applications";

type Props = { status: ApplicationStatus };

// Full class names, because Tailwind only finds classes written out in full.
export const STATUS_COLOURS: Record<ApplicationStatus, string> = {
  no_response: "bg-no-response",
  got_response: "bg-got-response",
  declined: "bg-declined",
  accepted: "bg-accepted",
};

const ICONS: Record<ApplicationStatus, React.ReactNode> = {
  no_response: (
    <>
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.5V8l2.5 1.5" />
    </>
  ),
  got_response: <path d="M2 3h12v8H7l-3 3v-3H2z" />,
  declined: <path d="M4 4l8 8M12 4l-8 8" />,
  accepted: <path d="M3 8.5l3.5 3.5L13 4.5" />,
};

// The coloured circle. Always show the status in words near it.
export function StatusIcon({ status, className = "size-6" }: Props & { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex flex-none items-center justify-center rounded-full text-paper forced-color-adjust-none ${STATUS_COLOURS[status]} ${className}`}
    >
      <svg
        viewBox="0 0 16 16"
        className="size-[58%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[status]}
      </svg>
    </span>
  );
}

// Colour, icon and words together, so nobody has to rely on colour alone.
export function StatusBadge({ status }: Props) {
  return (
    <span className="inline-flex items-center gap-2 font-bold whitespace-nowrap">
      <StatusIcon status={status} />
      <span className="pt-0.5">{STATUS_LABELS[status]}</span>
    </span>
  );
}
