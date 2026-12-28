import { PageBody, PageHeader } from "@/components/page-header";

// Shown straight away while the next page asks the database. It fades in after
// a moment, so a fast page does not flicker.
export default function Loading() {
  return (
    <>
      <PageHeader />
      <PageBody>
        <div className="motion-safe:animate-late">
          <p role="status" className="text-lg font-bold">
            Loading…
          </p>
          <div aria-hidden="true" className="mt-6 space-y-8">
            {[70, 45, 85].map((width) => (
              <div key={width} className="h-2.5 bg-line/40" style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
      </PageBody>
    </>
  );
}
