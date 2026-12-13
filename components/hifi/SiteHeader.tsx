"use client";

import { useEffect, useRef, useState } from "react";
import { JoinLink, SiteLogo } from "./SiteBrand";
import styles from "./Site.module.css";

const links = [
  ["Features", "#features"],
  ["Builders", "#builders"],
  ["Community", "#community"],
  ["Directory", "/directory"],
];

function Navigation() {
  return (
    <nav aria-label="Main" className={styles.links}>
      {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
    </nav>
  );
}

export function SiteHeader() {
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 821px)");
    const close = () => menu.current?.close();
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <header id="top" className={styles.header}>
      <div className={styles.bar}>
        <SiteLogo priority />
        <Navigation />
        <JoinLink />
        <button
          type="button"
          className={styles.toggle}
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-controls="site-menu"
          aria-expanded={open}
          onClick={(event) => {
            event.currentTarget.focus();
            menu.current?.showModal();
            setOpen(true);
          }}
        />
      </div>
      <dialog
        id="site-menu"
        ref={menu}
        aria-label="Site menu"
        className={styles.menu}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget || (event.target as Element).closest("a,button")) {
            menu.current?.close();
          }
        }}
      >
        <div>
          <div className={styles.bar}>
            <SiteLogo />
            <JoinLink />
            <button type="button" className={styles.toggle} aria-label="Close menu" autoFocus />
          </div>
          <Navigation />
        </div>
      </dialog>
    </header>
  );
}
