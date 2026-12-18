import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/site/SectionRenderer";
import { getPage, getSite } from "@/lib/data";
import { absoluteUrl } from "@/lib/seo";

/** Renders one of the seven pages from the database. Unpublished or missing pages show the 404 page. */
export async function PageView({ slug }: { slug: string }) {
  const page = await getPage(slug);
  if (!page || !page.isPublished) notFound();
  return (
    <>
      <SectionRenderer sections={page.sections} />
      {slug === "HOME" && <HomeJsonLd />}
    </>
  );
}

/** Structured data for Google: the chef (Person) and the business (LocalBusiness / FoodEstablishment). */
async function HomeJsonLd() {
  const site = await getSite();
  if (!site) return null;
  const image = site.chefPortrait ? absoluteUrl(site.chefPortrait.url) : site.ogImage ? absoluteUrl(site.ogImage.url) : undefined;
  const sameAs = site.socials.map((s) => s.url);
  const url = absoluteUrl("/");
  const data = [
    { "@context": "https://schema.org", "@type": "Person", name: site.chefName, jobTitle: site.chefTitle, description: site.shortBio, image, url, email: site.email, ...(sameAs.length ? { sameAs } : {}) },
    {
      "@context": "https://schema.org",
      "@type": "FoodEstablishment",
      name: site.siteName,
      description: site.seoDescription,
      url,
      image,
      email: site.email,
      ...(site.phone ? { telephone: site.phone } : {}),
      ...(site.address ? { address: site.address } : {}),
      ...(site.location ? { areaServed: site.location } : {}),
      servesCuisine: "Private chef · seasonal fine dining",
      ...(sameAs.length ? { sameAs } : {}),
    },
  ];
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
