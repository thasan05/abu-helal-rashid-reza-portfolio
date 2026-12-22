import Link from "next/link";
import { docKeys, schema } from "@/content/schema";
import { requireAdminSession } from "@/lib/auth/session";
import { when } from "@/lib/cms/when";
import { getStates } from "@/lib/cms/store";

export default async function Overview() {
  await requireAdminSession();
  const states = await getStates();
  const drafts = states.filter((s) => s.hasDraft);
  return (
    <>
      <header className="page-head"><h1>Overview</h1><p className="links"><a href="/admin/preview" target="_blank">Preview with drafts</a><a href="/" target="_blank">Open the live site</a></p></header>
      <p className="lead">{drafts.length === 0 ? "Everything you've written is published." : `${drafts.length === 1 ? "One part has" : `${drafts.length} parts have`} changes that visitors can't see yet.`}</p>
      <table>
        <thead><tr><th>Part of the site</th><th>Status</th><th>Last published</th></tr></thead>
        <tbody>
          {docKeys.map((k) => { const s = states.find((x) => x.key === k)!; return (
            <tr key={k}><td><Link href={`/admin/edit/${k}`}>{schema[k].title}</Link></td><td>{s.hasDraft ? <b className="tag">Draft waiting</b> : s.publishedAt ? "Published" : "Original text"}</td><td>{s.publishedAt ? when(s.publishedAt) : "Never edited"}</td></tr>
          ); })}
        </tbody>
      </table>
    </>
  );
}
