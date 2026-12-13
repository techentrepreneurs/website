import { SiteHeader } from "@/components/hifi/SiteHeader";
import { Hero } from "@/components/hifi/Hero";
import { InsideServer } from "@/components/hifi/InsideServer";
import { AllInOne } from "@/components/hifi/AllInOne";
import { Difference } from "@/components/hifi/Difference";
import { MeetBuilders } from "@/components/hifi/MeetBuilders";
import { LiveUpdates } from "@/components/hifi/LiveUpdates";
import { BuildInPublic } from "@/components/hifi/BuildInPublic";
import { Events } from "@/components/hifi/Events";
import { SuccessStories } from "@/components/hifi/SuccessStories";
import { Governance } from "@/components/hifi/Governance";
import { JoinCta } from "@/components/hifi/JoinCta";
import { SiteFooter } from "@/components/hifi/SiteFooter";
import { SiteStructuredData } from "./structured-data";
import inner from "./inner.module.css";

// Section order follows the designer's Figma frame "Desktop - 1".
// Sections whose real content does not exist yet render nothing (see each file).
export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--ts-bg)] text-[var(--ts-text)]">
      <SiteStructuredData />
      <a className={inner.skip} href="#main">Skip to content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="ts-home">
        <Hero />
        <InsideServer />
        <AllInOne />
        <Difference />
        <MeetBuilders />
        <LiveUpdates />
        <BuildInPublic />
        <Events />
        <SuccessStories />
        <Governance />
        <JoinCta />
      </main>
      <SiteFooter />
    </div>
  );
}
