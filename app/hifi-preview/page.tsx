import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Events, type EventItem } from "@/components/hifi/Events";
import { SuccessStories, type Story } from "@/components/hifi/SuccessStories";
import { Governance } from "@/components/hifi/Governance";

export const metadata: Metadata = {
  title: "Design preview | Tech Startups",
  robots: { index: false },
};

export default function HifiPreview() {
  if (!(process.env.NODE_ENV !== "production" || process.env.VERCEL_ENV === "preview")) {
    notFound();
  }

  // Designer placeholders only. Keep the two calendar tiles at 6 and 7.
  const fromToday = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
  const events: EventItem[] = [
    {
      id: "sample-ama",
      startsAt: fromToday(6),
      dateLabel: "THU 22 MAY, 5PM CEST",
      title: "AMA with Lena (Founder of Loomly)",
      description:
        "One founder. One thread. All your questions. Learn how Lena grew a bootstrapped B2B tool from $0 to $20K MRR with no paid marketing.",
      registerUrl: "https://example.com/#sample-ama",
    },
    {
      id: "sample-roast",
      startsAt: fromToday(7),
      dateLabel: "EVERY FRIDAY, 5PM CEST",
      title: "Roast Fridays",
      description:
        "Got a product idea or landing page? Drop it in the thread and get unfiltered, constructive feedback from other founders. Brutal honesty encouraged. Growth guaranteed.",
      registerUrl: "https://example.com/#sample-roast",
    },
  ];
  const stories: Story[] = [1, 2, 3].map((id) => ({
    id: `sample-${id}`,
    name: "Tariq",
    role: "Founder of Collabify",
    quote: "Launched my beta here, got 70 testers in a weekend.",
    avatarSrc: "/hifi/stories/tariq.png",
  }));

  return (
    <main className="bg-[var(--ts-bg)] pt-[66px] text-[var(--ts-text)]">
      <Events items={events} />
      <SuccessStories items={stories} />
      <Governance />
    </main>
  );
}
