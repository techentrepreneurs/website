"use client";

import { env } from "@/lib/env";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0a0a0a", color: "white", fontFamily: "Inter, system-ui, sans-serif" }}>
        <style>{`
          main { min-height: 100svh; display: grid; place-content: center; text-align: center;
            padding: 24px; box-sizing: border-box; text-wrap: balance;
            background: radial-gradient(ellipse 690px 360px at top left, #ffffff12, transparent); }
          h1 { margin: 40px 0 14px; font-size: clamp(36px, 5vw, 60px); font-weight: 500;
            letter-spacing: -.06em; line-height: 1.1; }
          p { margin: 0 0 32px; color: #aaa; font-size: 17px; line-height: 1.4; }
          a { color: #e8e8e8; text-underline-offset: 4px; }
          button, nav a { display: inline-grid; place-items: center; padding: 0 18px; min-height: 44px;
            font: 500 15px system-ui, sans-serif; border: 0; border-radius: 999px; cursor: pointer; }
          button { background: white; color: #0a0a0a; box-shadow: inset 0 -5px 24px #0005; }
          nav a { margin-left: 12px; background: #181818; text-decoration: none; box-shadow: inset 0 0 0 1px #ffffff18; }
          :focus-visible { outline: 2px solid white; outline-offset: 4px; }
        `}</style>
        <main>
          {/* eslint-disable-next-line @next/next/no-img-element, @next/next/no-html-link-for-pages -- independent of the root layout and router */}
          <a href="/"><img src="/hifi/hero/logo.svg" width="159" height="18" alt="Tech Startups home" /></a>
          <h1>We couldn’t load this page</h1>
          <p>The problem is on our end. You can still <a href={env.NEXT_PUBLIC_DISCORD_URL}>reach us on Discord</a>.</p>
          <nav>
            <button type="button" onClick={reset}>Try again</button>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- full reload after a root failure */}
            <a href="/">Go home</a>
          </nav>
        </main>
      </body>
    </html>
  );
}
