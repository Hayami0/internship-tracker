import Link from "next/link";
import { PageBody, PageHeader } from "@/components/page-header";

export default function NotFound() {
  return (
    <>
      <PageHeader title="This application does not exist" />
      <PageBody>
        <p className="max-w-prose text-lg">
          It may have been deleted, or the address may be wrong.{" "}
          <Link href="/applications" className="font-bold text-brand-text underline">
            See all your applications
          </Link>
        </p>
      </PageBody>
    </>
  );
}
