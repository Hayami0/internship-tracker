import { requireUser } from "@/lib/auth";
import { downloadName, isDocumentKind } from "@/lib/documents";

// Sends one of your own documents. The database only finds files in your folder.
export async function GET(_request: Request, { params }: RouteContext<"/documents/[kind]">) {
  const { supabase, userId } = await requireUser();
  const { kind } = await params;
  if (!isDocumentKind(kind)) return new Response("This document does not exist.", { status: 404 });

  // Supabase keeps copies of files for a while. A label that is new each time
  // makes sure that you never get an old or deleted version.
  const { data, error } = await supabase.storage
    .from("documents")
    .download(`${userId}/${kind}`, { cacheNonce: crypto.randomUUID() }, { cache: "no-store" });
  if (error) {
    return new Response("This document could not be opened. Go back and try again.", { status: 404 });
  }
  return new Response(data, {
    headers: {
      "Content-Type": data.type || "application/octet-stream",
      // "attachment" saves the file and never opens it as a page of this site.
      "Content-Disposition": `attachment; filename="${downloadName(kind, data.type)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
