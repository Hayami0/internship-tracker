import type { Metadata } from "next";
import { PageBody, PageHeader } from "@/components/page-header";
import { requireUser } from "@/lib/auth";
import { DOCUMENT_KINDS, MAX_FILE_MB } from "@/lib/documents";
import { DocumentRow, type SavedDocument } from "./documents";
import { Invites } from "./invites";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const { supabase, userId } = await requireUser();
  const storage = supabase.storage.from("documents");
  const [files, owner, invites] = await Promise.all([
    storage.list(userId),
    supabase.rpc("is_owner"),
    supabase.rpc("list_invites"),
  ]);
  const error = files.error ?? owner.error ?? invites.error;
  if (error) throw new Error("Could not load the profile", { cause: error });

  // The list does not hold the name each file had on your device, so ask for it.
  const saved = Object.fromEntries(
    await Promise.all(
      (files.data ?? []).map(async (file): Promise<[string, SavedDocument]> => {
        const { data } = await storage.info(`${userId}/${file.name}`);
        return [
          file.name,
          {
            name: String(data?.metadata?.name ?? "Your file"),
            size: Number(file.metadata?.size ?? 0),
            savedAt: file.updated_at ?? new Date().toISOString(),
          },
        ];
      }),
    ),
  );
  const now = new Date().toISOString();

  return (
    <>
      <PageHeader active="Profile" title="Profile" />
      <PageBody>
        <section>
          <h2 className="text-xl font-extrabold">Your documents</h2>
          <p className="max-w-prose text-muted">
            Keep one file of each here, ready for your next application. PDF, Word, JPG or PNG, up to{" "}
            {MAX_FILE_MB} MB.
          </p>
          <ul className="mt-2">
            {DOCUMENT_KINDS.map((kind) => (
              <DocumentRow key={kind} kind={kind} saved={saved[kind] ?? null} serverToday={now.slice(0, 10)} />
            ))}
          </ul>
        </section>
        {owner.data && <Invites invites={invites.data ?? []} serverNow={now} />}
      </PageBody>
    </>
  );
}
