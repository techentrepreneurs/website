import { linkWorks, safeWebsite } from "@/lib/hifi/siteCheck";
import { authorAvatar, companyLogo } from "@/app/profile-images";
import { AuthorAvatar } from "@/components/CompanyFavicon";
import styles from "./company.module.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { JoinCta } from "@/components/hifi/JoinCta";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { findProject, getPosts } from "@/lib/hifi/builders";
import { Breadcrumbs } from "@/app/structured-data";
import mongoose from "mongoose";
import { CompanyHeader } from "./CompanyHeader";
import { Fold } from "./Fold";
import { attachmentSlots, discordMarkup, noIndentedCode, referencedAttachments, tidyBold } from "./discordMarkup";
import { Gallery, PostMedia, postMedia } from "./PostMedia";
import { mentionLabels } from "./mentions";
import { personName } from "@/lib/hifi/profile";

/** The page opens on a builder's latest posts; the rest of a long log has its own page. */
const POSTS = 6;

const dateLabel = (date: Date) => new Date(date).toLocaleDateString("en-US", {
  year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
});

const hostOf = (link: string) => {
  try {
    return new URL(link).hostname;
  } catch {
    return "";
  }
};

/** Addresses of the company's own that no longer lead to it, so its old posts don't link there either. */
async function goneHosts({ slug, website }: { slug: string; website: string }, contents: string[]) {
  const letters = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
  const hosts = contents
    .flatMap((content) => content.match(/https?:\/\/[^\s)>\]]+/g) ?? [])
    .map(hostOf)
    .filter((host) => letters(host).includes(letters(slug)));
  const own = [...new Set([hostOf(website), ...hosts])].filter(Boolean);
  const safe = await Promise.all(own.map((host) => safeWebsite(`https://${host}`)));
  return new Set(own.filter((_, i) => !safe[i]));
}

/** A link as Markdown and the check both know it, without the full stop that ends its sentence. */
const bareLink = (link: string) => link.replace(/[.,;:!?*_]+$/, "").replace(/^www\./, "http://www.");

/** Links in the posts that lead nowhere today: their words stay, and stop being links. */
async function deadLinks(contents: string[]) {
  const links = [...new Set(contents.flatMap((content) =>
    content.match(/(?:https?:\/\/|\bwww\.)[^\s<>)\]"'`]+/g) ?? []).map(bareLink))];
  const works = await Promise.all(links.map((link) => linkWorks(link)));
  return new Set(links.filter((_, i) => !works[i]));
}

export async function Company({ slug, all }: { slug: string; all?: boolean }) {
  // Database errors throw: a revalidation then keeps the last good page, and a
  // first render shows app/error.tsx instead of a false 404.
  const company = await findProject(slug);
  if (!company) notFound();

  const updates = await getPosts(company.id, all ? 200 : POSTS);
  const db = mongoose.connection.db!;

  const contents = updates.map(({ content }) => tidyBold(content));
  const [website, logo, avatars, labels, gone, dead] = await Promise.all([
    company.website ? safeWebsite(company.website) : null,
    company.website ? companyLogo(company.website) : null,
    Promise.all(updates.map(({ author }) => {
      const src = author.avatar_url;
      return src && !src.includes("/embed/") ? authorAvatar(src) : null;
    })),
    mentionLabels(db, contents),
    goneHosts(company, contents),
    deadLinks(contents),
  ]);

  return (
    <div className={inner.page}>
      <a className={inner.skip} href="#main">Skip to content</a>
      <div className={inner.nav}><SiteHeader /></div>
      <main id="main" tabIndex={-1} className={inner.main}>
        <Breadcrumbs
          trail={[
            { name: "Company Directory", path: "/directory" },
            { name: company.name, path: `/company/${slug}` },
          ]}
        />
        <div className={styles.layout}>
          <CompanyHeader
            project={company}
            all={all}
            website={website}
            logo={website ? logo : null}
            showBuilder={updates.length !== 1 || String(updates[0].author.id) !== company.builder.id}
          />
          <section className={styles.feed} aria-labelledby="updates">
            <h2 id="updates" className="ts-h3">{all ? "All Updates" : company.updates === 1 ? "First Update" : "Latest Updates"}</h2>
            {updates.length === 0 && <p className={styles.empty}>No updates yet.</p>}
            {updates.map((update, index) => {
              const media = postMedia(update._id.toString(), update.attachments);
              const available = media.flatMap((item, i) => (item ? [i] : []));
              const inline = referencedAttachments(contents[index], available);
              const own = String(update.author.id) === company.builder.id;
              const author = own ? company.builder.name : personName(update.author.display_name, company.name);
              const rest = available.filter((i) => !inline.has(i));
              return (
              <article key={update._id.toString()} id={`update-${index + 1}`} className={styles.post} data-media={rest.length > 0 || undefined}>
                <header>
                  <AuthorAvatar src={(own && company.builder.avatar) || avatars[index]} name={author} />
                  <p>{author}</p>
                  <time dateTime={new Date(update.created_at).toISOString()}>
                    {dateLabel(update.created_at)}
                  </time>
                </header>
                <Fold label={`${author}'s update from ${dateLabel(update.created_at)}`}>
                <div className={styles.content}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, noIndentedCode]}
                    rehypePlugins={[[discordMarkup, labels], [attachmentSlots, available]]}
                    components={{
                      h1: ({ children }) => <h3>{children}</h3>,
                      h2: ({ children }) => <h3>{children}</h3>,
                      a: ({ href = "", children }) => gone.has(hostOf(href)) || dead.has(bareLink(href))
                        ? <>{children}</>
                        : <a href={href} target="_blank" rel="noopener noreferrer nofollow ugc">{children}</a>,
                      figure: ({ node, ...props }) => {
                        const slot = node?.properties?.dataAttachment;
                        const item = slot === undefined ? null : media[Number(slot)];
                        return item ? <PostMedia media={item} /> : <figure {...props} />;
                      },
                    }}
                  >
                    {contents[index]}
                  </ReactMarkdown>
                </div>
                </Fold>
                {rest.length > 0 && <Gallery media={rest.map((i) => media[i]!)} />}
              </article>
              );
            })}
            {!all && company.updates > updates.length && (
              <Link className={styles.older} href={`/company/${slug}/updates#update-${POSTS + 1}`}>
                All {company.updates} updates
              </Link>
            )}
          </section>
        </div>
      </main>
      <JoinCta />
      <SiteFooter />
    </div>
  );
}
