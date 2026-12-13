import { authorAvatar, companyLogo } from "@/app/profile-images";
import { AuthorAvatar } from "@/components/CompanyFavicon";
import styles from "./company.module.css";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { JoinCta } from "@/components/hifi/JoinCta";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { CompanyMetadata } from "@/lib/models/CompanyMetadata";
import { connectDB } from "@/lib/db";
import { createSlug } from "@/lib/utils";
import mongoose from "mongoose";
import { CompanyHeader } from "./CompanyHeader";
import { attachmentSlots, discordMarkup, referencedAttachments } from "./discordMarkup";
import { PostMedia, postMedia } from "./PostMedia";
import { mentionLabels } from "./mentions";

// Revalidate every hour
export const revalidate = 3600;

interface CompanyPageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static params for all companies
export async function generateStaticParams() {
  try {
    await connectDB();
    const companies = await CompanyMetadata.find({}).lean().exec();

    return companies.map((company) => ({
      slug: createSlug(company.name),
    }));
  } catch (error) {
    console.error("Error generating static params:", error);
    return [];
  }
}

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: CompanyPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    await connectDB();
    const companies = await CompanyMetadata.find({}).lean().exec();
    const company = companies.find((c) => createSlug(c.name) === slug);

    if (!company) {
      return {
        title: "Company Not Found - Tech Startups",
      };
    }

    return {
      title: `${company.name} - Tech Startups`,
      description: company.description,
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Company - Tech Startups",
    };
  }
}

export default async function CompanyPage({ params }: CompanyPageProps) {
  const { slug } = await params;

  try {
    await connectDB();

    // Find company by slug
    const companies = await CompanyMetadata.find({}).lean().exec();
    const company = companies.find((c) => createSlug(c.name) === slug);

    if (!company) {
      notFound();
    }

    // Fetch latest 3 builder posts for this company
    // Use raw MongoDB connection to avoid Mongoose type casting issues with Long values
    const db = mongoose.connection.db;
    if (!db) {
      throw new Error("Database connection not established");
    }

    // Query using the raw channel_id (MongoDB Long object) to match the database type
    // Filter out soft-deleted updates (where deleted_at is not null)
    const updates = await db
      .collection("company_updates")
      .find({
        original_channel_id: company.channel_id,
        deleted_at: null, // Only fetch non-deleted updates
      })
      .sort({ created_at: -1 })
      .limit(3)
      .toArray();

    const [logo, avatars, labels] = await Promise.all([
      companyLogo(company.website_url),
      Promise.all(updates.map((update) => authorAvatar(update.author.avatar_url))),
      mentionLabels(db, updates.map((update) => String(update.content ?? ""))),
    ]);

    return (
      <div className={inner.page}>
        <div className={inner.nav}><SiteHeader /></div>
        <main className={inner.main}>
          <div className={styles.layout}>
            <CompanyHeader
              name={company.name}
              description={company.description}
              websiteUrl={company.website_url}
              logo={logo}
            />
            <section className={styles.feed} aria-labelledby="updates">
              <h2 id="updates" className="ts-h3">Latest Updates</h2>
              {updates.length === 0 && <p className={styles.empty}>No updates yet.</p>}
              {updates.map((update, index) => {
                const media = postMedia(update._id.toString(), update.attachments);
                const available = media.flatMap((item, i) => (item ? [i] : []));
                const inline = referencedAttachments(String(update.content ?? ""), available);
                const rest = available.filter((i) => !inline.has(i));
                return (
                <article key={update._id.toString()} className={styles.post}>
                  <header>
                    <AuthorAvatar src={avatars[index]} name={update.author.display_name} />
                    <p>{update.author.display_name}</p>
                    <time dateTime={new Date(update.created_at).toISOString()}>
                      {new Date(update.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </time>
                  </header>
                  <div className={styles.content}>
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[[discordMarkup, labels], [attachmentSlots, available]]}
                      components={{
                        h1: ({ children }) => <h3>{children}</h3>,
                        h2: ({ children }) => <h3>{children}</h3>,
                        figure: ({ node, ...props }) => {
                          const slot = node?.properties?.dataAttachment;
                          const item = slot === undefined ? null : media[Number(slot)];
                          return item ? <PostMedia media={item} /> : <figure {...props} />;
                        },
                      }}
                    >
                      {update.content}
                    </ReactMarkdown>
                    {rest.map((i) => <PostMedia key={i} media={media[i]!} />)}
                  </div>
                </article>
                );
              })}
            </section>
          </div>
        </main>
        <JoinCta />
        <SiteFooter />
      </div>
    );
  } catch (error) {
    console.error("Error loading company page:", error);
    notFound();
  }
}
