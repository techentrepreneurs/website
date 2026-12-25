import { Contents } from "./Contents";
import styles from "./privacy.module.css";
import { POLICY_EFFECTIVE } from "./effective";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/hifi/SiteHeader";
import { JoinCta } from "@/components/hifi/JoinCta";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import inner from "@/app/inner.module.css";
import { env } from "@/lib/env";
import { pageMetadata } from "../metadata";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy | Tech Startups",
  description:
    "What Tech Startups collects when you join the Discord server, who sees your intro, what helps check it, and how to have your information deleted.",
});

const effective = new Date(`${POLICY_EFFECTIVE}T00:00:00Z`).toLocaleDateString("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});

const sections = {
  short: "The short version",
  scope: "What this covers",
  intro: "When you send an intro",
  member: "When you’re a member",
  builder: "When you run a builder channel",
  site: "When you visit this website",
  ai: "How we use AI",
  services: "Services that receive information",
  sharing: "Who can see what",
  retention: "How long we keep it",
  rights: "Your choices and rights",
  security: "Security",
  changes: "Changes to this policy",
  contact: "Contact us",
};

const services = [
  {
    name: "AI providers",
    gets: "Your intro and LinkedIn profile, messages in builder channels, discussions a moderator chooses to announce, and messages used to test moderation",
    why: "Recommend an answer on intros, summarize posts and fill in directory entries. Anthropic does most of this work.",
  },
  {
    name: "AI-writing checker",
    gets: "The text of your intro, your LinkedIn About section and recent posts",
    why: "Estimates how much was written by AI.",
  },
  {
    name: "LinkedIn lookup",
    gets: "The LinkedIn address on your intro",
    why: "Finds your public profile.",
  },
  {
    name: "Hosting and storage",
    gets: "The records described on this page",
    why: "Run the bot and this website, and store the data and logs.",
  },
];

export default function PrivacyPage() {
  return (
    <div className={inner.page}>
      <a className={inner.skip} href="#main">Skip to content</a>
      <div className={inner.nav}><SiteHeader /></div>
      <main id="main" tabIndex={-1} className={inner.main}>
        <article>
          <div className={inner.band}>
            <div className={`${inner.frame} ${styles.intro}`}>
              <h1 className="ts-display">Privacy Policy</h1>
              <p>
                What we collect on techstartups.gg, in our Discord server and through its bot,
                who sees it, and how to have it deleted.
              </p>
              <p>
                Effective <time dateTime={POLICY_EFFECTIVE}>{effective}</time>
              </p>
            </div>
          </div>

          <div className={styles.layout}>
            <Contents sections={sections} />
            <div className={styles.policy}>
              <h2 id="short">{sections.short}</h2>
              <ul>
                <li>To join, you give us an intro and your LinkedIn profile. We look the profile up and use AI to help check it. A moderator makes the decision.</li>
                <li>Your intro is private until you’re let in. Then it is posted in the server, with your LinkedIn address, to welcome you.</li>
                <li>What you post in a builder channel can appear on this website.</li>
                <li>We don’t sell your information, use it for advertising or train AI models on it.</li>
                <li>You can ask us to show you, correct or delete what we hold.</li>
              </ul>

              <h2 id="scope">{sections.scope}</h2>
              <p>
                Tech Startups runs the Tech Startups Discord server, its bot, called Verify Tech Bot,
                and techstartups.gg. “We” and “us” on this page mean Tech Startups. We are responsible
                for the information described here. Discord handles your information separately, under
                its own <Link href="https://discord.com/privacy">privacy policy</Link>. You must be old
                enough to use Discord where you live.
              </p>

              <h2 id="intro">{sections.intro}</h2>
              <p>When you send the intro form, we store:</p>
              <ul>
                <li>what you wrote, the LinkedIn address you gave, and any edits you make;</li>
                <li>
                  your Discord user ID, username, display name, avatar, roles, the interests you
                  picked, the dates you opened your account and joined the server, whether you have
                  joined before, and whether Discord has flagged the account for spam;
                </li>
                <li>any intros you sent before and what was decided.</li>
              </ul>
              <p>To check that the intro is real, the bot then:</p>
              <ul>
                <li>
                  looks up your public LinkedIn profile and keeps a copy. That includes your name,
                  photo, headline, About section, location, work and education history, skills,
                  verifications, recommendations, follower and connection counts, and recent posts;
                </li>
                <li>
                  opens the links in your intro and profile, saves their titles and preview images,
                  and looks up when a website’s domain was registered and the public details of a
                  GitHub account or project;
                </li>
                <li>asks AI services for a recommendation, and for an estimate of how much of the text was written by AI;</li>
                <li>shows moderators other applicants who share your LinkedIn profile, employer or website.</li>
              </ul>
              <p>
                Only the server’s admins and moderators see this. They may write notes about an
                intro while they review it, and we record who decided and when. After a no, you
                can send a new intro. If we limit your access instead, you can’t, and the limit
                stays if you leave and come back.
              </p>
              <p>Please leave sensitive personal information out of your intro.</p>

              <h2 id="member">{sections.member}</h2>
              <p>The bot keeps:</p>
              <ul>
                <li>
                  a list of server members: Discord user ID, username, display name, nickname,
                  avatar, roles, the dates you joined and left, whether you boost the server, and
                  when you last posted;
                </li>
                <li>the builder channels you follow, so it can notify you;</li>
                <li>moderation records, such as limited access, so they still apply if you leave and come back;</li>
                <li>logs it needs to find and fix errors.</li>
              </ul>
              <p>
                The bot doesn’t routinely store general chat. In 2026 we did copy server messages,
                general chat included, to test whether AI could help with moderation. It doesn’t
                collect your online status or your direct messages with other people. Some older
                records hold a custom status, or how members voted on an intro. We no longer
                collect either.
              </p>

              <h2 id="builder">{sections.builder}</h2>
              <p>
                Builder and company channels are public to members, and we keep a full copy of them:
                messages, threads, files, reactions, and the names and avatars of everyone who
                posted, reacted or was mentioned. The copy lets us bring a channel back after it
                closes. A message you edit or delete on Discord can remain in it as first posted.
              </p>
              <p>
                Qualifying posts are also forwarded to the server’s builder updates, including a
                preview room that newcomers can read, and published on this website with the
                author’s name, avatar, images and videos, and the names of members it mentions.
                The directory lists the company’s name, description and links. If you delete a
                post, we remove the forwarded copies and take it off this website, but keep a
                record. If you edit one, the main copy and this website follow. The preview room
                may keep the first version.
              </p>

              <h2 id="site">{sections.site}</h2>
              <p>
                This website has no accounts, sets no cookies and runs no analytics or advertising
                trackers. Our hosting provider processes basic request information, such as your IP
                address, browser type, the page requested and the time, to deliver pages and keep
                them secure. Some images and videos load straight from Discord, and some company
                icons from Google. They then see your IP address too.
              </p>

              <h2 id="ai">{sections.ai}</h2>
              <p>
                AI helps us read intros, summarize builder posts and discussions we announce,
                describe companies in the directory, and advise moderators on a builder’s updates.
                We have also tested it for moderation. It only recommends: an admin or moderator
                makes every decision on an intro.
              </p>
              <p>
                We don’t train AI models on Discord messages, intros or profiles. Every intro gets
                the AI check, so if you’d rather not be checked this way, don’t send one.
              </p>

              <h2 id="services">{sections.services}</h2>
              <div className={styles.columns} aria-hidden="true"><span>Service</span><span>What it gets</span><span>What it does</span></div>
              <dl className={styles.services}>
                {services.map(({ name, gets, why }) => (
                  <div key={name}>
                    <dt>{name}</dt>
                    <dd>{gets}</dd>
                    <dd>{why}</dd>
                  </div>
                ))}
              </dl>
              <p>
                They work for us under their own terms and may process information in other
                countries, including the United States.
              </p>

              <h2 id="sharing">{sections.sharing}</h2>
              <ul>
                <li><strong>Admins and moderators</strong> see intros, the checks on them, notes and moderation records.</li>
                <li><strong>Members</strong> see your intro and LinkedIn address once you’re let in, and whatever you post in channels they can open.</li>
                <li><strong>Everyone</strong> can see what this website publishes from builder channels.</li>
                <li>
                  <strong>Authorities or others</strong> may receive information when the law requires
                  it, or when it is needed to protect someone’s rights or safety, investigate abuse
                  or keep the server secure.
                </li>
              </ul>

              <h2 id="retention">{sections.retention}</h2>
              <p>
                We keep information while we need it to run the server, and most of it has no
                automatic deletion date. That includes intros we didn’t approve, the LinkedIn
                profile we looked up, and your entry in the member list after you leave: we use
                them if you apply again. The channel archive is kept after a channel closes.
                Records of our moderation test are deleted from our database after 30 days, but
                copies in the moderators’ channel stay until we remove them.
              </p>
              <p>
                We delete or anonymize information when you ask, unless the law requires us to keep
                it, and when we no longer need it. The services above have their own retention
                periods.
              </p>

              <h2 id="rights">{sections.rights}</h2>
              <p>
                You can ask us to show you, correct or delete what we hold about you. Depending on
                where you live, you may also have the right to restrict, object to or move it, to
                withdraw consent, and to complain to your privacy regulator.
              </p>
              <p>
                We use information to provide the features you ask for, to run a safe server for
                builders, to meet legal obligations, and with your consent where that applies.
              </p>

              <h2 id="security">{sections.security}</h2>
              <p>
                We limit who can reach this information, and it is encrypted when it is sent and
                when it is stored.
              </p>

              <h2 id="changes">{sections.changes}</h2>
              <p>
                When this policy changes, we post the new version here with a new date. If a change
                materially affects how the bot uses Discord data, we give extra notice when appropriate
                and complete any review Discord requires.
              </p>

              <h2 id="contact">{sections.contact}</h2>
              <p>
                For any privacy question or request, join the{" "}
                <Link href={env.NEXT_PUBLIC_DISCORD_URL}>Tech Startups Discord server</Link> and
                privately contact an administrator or moderator. Say it is about privacy and give
                your Discord user ID. We may ask you to show that the account is yours. A person
                handles each request, and if we can’t do all of what you ask, we’ll explain why.
              </p>
            </div>
          </div>
        </article>
      </main>
      <JoinCta />
      <SiteFooter />
    </div>
  );
}
