import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { isDocKey, schema } from "@/content/schema";
import { requireAdminSession } from "@/lib/auth/session";
import { builtIn, getUploads } from "@/lib/cms/photos";
import { getDrafts, getRevisions, getStates } from "@/lib/cms/store";
import { when } from "@/lib/cms/when";

export default async function Edit({ params }: { params: Promise<{ key: string }> }) {
  await requireAdminSession();
  const { key } = await params;
  if (!isDocKey(key)) notFound();
  const [drafts, states, revisions, uploads] = await Promise.all([getDrafts(), getStates(), getRevisions(key), getUploads()]);
  const state = states.find((s) => s.key === key)!;
  return (
    <Editor
      key={key} docKey={key} schema={schema[key]} initial={drafts[key] as unknown as Record<string, unknown>}
      hasDraft={state.hasDraft} revisions={revisions.map((r) => ({ id: r.id, label: `${when(r.published_at)}${r.published_by ? ` by ${r.published_by}` : ""}` }))}
      photos={[...uploads.map((u) => ({ src: `/media/${u.id}`, name: u.filename })), ...builtIn]}
    />
  );
}
