/**
 * Runs in <head> before the first paint. It turns motion on (the `ts-motion` class) only
 * for a person's browser that allows it, so reveal start states never apply to visitors
 * without JavaScript, people who prefer reduced motion, crawlers, link previews or
 * screenshot tools. If the motion runtime has not started within 5 seconds (a failed or
 * very slow script), it turns motion off again so nothing stays hidden.
 */
export const MOTION_GATE = `(function(){try{var d=document.documentElement,n=navigator;
if(!window.matchMedia||matchMedia("(prefers-reduced-motion: reduce)").matches||n.webdriver||!("IntersectionObserver" in window)||/bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(n.userAgent))return;
d.classList.add("ts-motion");
setTimeout(function(){if(!d.classList.contains("ts-ready"))d.classList.remove("ts-motion")},5000)}catch(e){}})();`;
