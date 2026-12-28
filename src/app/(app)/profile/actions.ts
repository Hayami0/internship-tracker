"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { checkFile, isDocumentKind } from "@/lib/documents";

export type Result = { message?: string };

export async function uploadDocument(kind: string, form: FormData): Promise<Result> {
  const { supabase, userId } = await requireUser();
  const file = form.get("file");
  if (!isDocumentKind(kind) || !(file instanceof File)) return { message: "Choose a file." };

  const bytes = new Uint8Array(await file.arrayBuffer());
  const checked = checkFile(file.name, bytes);
  if ("error" in checked) return { message: checked.error };

  const { error } = await supabase.storage
    .from("documents")
    .upload(`${userId}/${kind}`, new Blob([bytes], { type: checked.type }), {
      upsert: true, // A new file takes the place of the old one.
      cacheControl: "0",
      metadata: { name: file.name.slice(0, 200) },
    });
  if (error) {
    console.error("uploadDocument", error.message);
    return { message: "Could not save the file. Your old file, if any, is still here. Try again." };
  }
  revalidatePath("/profile");
  return {};
}

export async function removeDocument(kind: string): Promise<Result> {
  const { supabase, userId } = await requireUser();
  if (!isDocumentKind(kind)) return { message: "This document does not exist." };
  const { error } = await supabase.storage.from("documents").remove([`${userId}/${kind}`]);
  if (error) {
    console.error("removeDocument", error.message);
    return { message: "Could not delete. Nothing was changed. Try again." };
  }
  revalidatePath("/profile");
  return {};
}

export async function makeInvite(): Promise<Result & { code?: string }> {
  const { supabase } = await requireUser();
  // The database refuses this for everyone except the owner.
  const { data, error } = await supabase.rpc("create_invite");
  if (error) {
    console.error("makeInvite", error.code, error.message);
    return { message: "Could not make a code. Try again." };
  }
  revalidatePath("/profile");
  return { code: data };
}
