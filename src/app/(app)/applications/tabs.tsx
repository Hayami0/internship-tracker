import Link from "next/link";

type Props = { active: "applied" | "toApply"; applied: number | null; toApply: number | null };

// Switches between what you sent and what you still want to send.
export function Tabs({ active, applied, toApply }: Props) {
  const tabs = [
    { key: "applied", href: "/applications", label: "Applied", count: applied },
    { key: "toApply", href: "/applications/to-apply", label: "To apply", count: toApply },
  ];
  return (
    <nav aria-label="Lists" className="mb-7 inline-flex rounded-full border-2 border-line p-0.5">
      {tabs.map(({ key, href, label, count }) => (
        <Link
          key={key}
          href={href}
          aria-current={key === active ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full px-5 pt-1 font-bold ${key === active ? "bg-action text-white" : ""}`}
        >
          {label}
          {count !== null && ` (${count})`}
        </Link>
      ))}
    </nav>
  );
}
