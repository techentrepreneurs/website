import { env } from "@/lib/env";
import { siteName, siteOrigin } from "./metadata";

/** Renders schema.org data; `<` is escaped so text from the database cannot close the tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

const organization = {
  "@type": "Organization",
  "@id": `${siteOrigin}/#organization`,
  name: siteName,
  alternateName: "techstartups.gg",
  url: `${siteOrigin}/`,
  logo: { "@type": "ImageObject", url: `${siteOrigin}/icon-512.png`, width: 512, height: 512 },
  description:
    "A free Discord community where people building their own products share progress, trade feedback and ship.",
  sameAs: [env.NEXT_PUBLIC_DISCORD_URL],
};

/** Home page only: names the site for search results and ties it to the community. */
export function SiteStructuredData() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@graph": [
          organization,
          {
            "@type": "WebSite",
            "@id": `${siteOrigin}/#website`,
            name: siteName,
            alternateName: "techstartups.gg",
            url: `${siteOrigin}/`,
            publisher: { "@id": `${siteOrigin}/#organization` },
            inLanguage: "en",
          },
        ],
      }}
    />
  );
}

/** Home › Directory › page, shown by search engines in place of the raw URL. */
export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [{ name: "Home", path: "/" }, ...trail].map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: crumb.name,
          item: crumb.path === "/" ? `${siteOrigin}/` : `${siteOrigin}${crumb.path}`,
        })),
      }}
    />
  );
}
