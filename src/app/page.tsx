import { Site } from "@/components/site/Site";
import { getPublishedForVisitors } from "@/lib/cms/store";
import { siteUrl } from "@/lib/site-url";

// Publishing refreshes the page at once; this is the fallback for changes made elsewhere.
export const revalidate = 600;

export default async function Home() {
  const content = await getPublishedForVisitors();
  const { identity: id, seo, credentials } = content;
  const person = {
    "@context": "https://schema.org", "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person", name: `${id.firstLine} ${id.secondLine}`, jobTitle: id.role, worksFor: { "@type": "Organization", name: id.company },
      description: seo.description, url: siteUrl(seo.url), image: new URL(seo.image, siteUrl(seo.url)).href, sameAs: [id.linkedin],
      hasCredential: credentials.education.map((e) => ({ "@type": "EducationalOccupationalCredential", name: e.title, recognizedBy: { "@type": "Organization", name: e.place } })),
    },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <Site content={content} />
    </>
  );
}
