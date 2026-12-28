import Link from "next/link";
import { PageBody, PageHeader } from "@/components/page-header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageHeader title="This page does not exist" />
      <PageBody>
        <p className="max-w-prose text-lg">
          The address may be wrong.{" "}
          <Link href="/" className="font-bold text-brand-text underline">
            Go to the dashboard
          </Link>
        </p>
      </PageBody>
    </>
  );
}
