"use client";

import { Menu, X } from "lucide-react";
import { MkMark } from "@/components/website/marks/MkMark";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { trackEvent } from "@/lib/website/gtag";
import motion from '@/components/ui/motion.module.css';

// One `links` array drives both the desktop row and the mobile sheet. Home is reached through the
// logo; Industries and Contact remain live routes, reached from the footer and from Speak to MK.
// Fraud Readiness sits immediately before Insights: it is a commercial decision surface, and a
// prospect should meet it before the editorial content rather than after it.
const links = [
  { name: "Services", href: "/services" },
  { name: "Fraud Readiness", href: "/fraud-readiness" },
  { name: "Risk Intelligence", href: "/risk-intelligence" },
  { name: "Insights", href: "/insights" },
  { name: "About", href: "/about" },
];

// Every page draws its own menu, so where the last menu was going is remembered here and picked up by the next one.
const visit: { to: string | null } = { to: null };
// Whether the visitor last used a key. A browser may drop the focus ring when a script moves focus after a click, so
// it is told to show the ring whenever a key brought the visitor there.
const last = { byKey: false };
function place(node: HTMLElement | null | undefined, options: FocusOptions = {}) {
  node?.focus({ ...options, ...(last.byKey ? { focusVisible: true } : {}) } as FocusOptions);
}
/** How long a chosen page may take before the menu says so and offers the choice again. */
const SLOW_MS = 10000;

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // The page chosen in the menu, until it has opened. The menu stays up and says so, however long that takes.
  const [opening, setOpening] = useState<string | null>(null);
  const [stalled, setStalled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const byKey = () => { last.byKey = true; };
    const byPointer = () => { last.byKey = false; };
    window.addEventListener("keydown", byKey, true);
    window.addEventListener("pointerdown", byPointer, true);
    return () => {
      window.removeEventListener("keydown", byKey, true);
      window.removeEventListener("pointerdown", byPointer, true);
    };
  }, []);

  // Close the sheet once the chosen page is there, and put focus on its heading, where the ring shows a keyboard user
  // that they have arrived. Nothing is styled here: the heading takes the site's own focus-visible ring.
  useEffect(() => {
    setMobileOpen(false);
    setOpening(null);
    setStalled(false);
    if (visit.to !== pathname) return;
    // The heading may still be on its way, so it is waited for. A visitor who moves on first is left where they are.
    let frame = 0;
    const stop = () => { observer.disconnect(); cancelAnimationFrame(frame); clearTimeout(limit); };
    const find = () => {
      const heading = document.querySelector<HTMLElement>("main h1");
      if (!heading) return;
      stop();
      visit.to = null;
      frame = requestAnimationFrame(() => {
        const at = document.activeElement;
        if (at && at !== document.body && !at.closest("header")) return;
        heading.closest<HTMLElement>("main")!.inert = false;
        heading.tabIndex = -1;
        place(heading, { preventScroll: true });
      });
    };
    const observer = new MutationObserver(find);
    const limit = setTimeout(stop, 15000);
    observer.observe(document.body, { childList: true, subtree: true });
    find();
    return stop;
  }, [pathname]);

  // A page brought back by the browser's Back button must not still say that something is opening.
  useEffect(() => {
    const restored = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      visit.to = null;
      setOpening(null);
      setMobileOpen(false);
    };
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);

  // A page that has not come is not left saying that it is opening. If it does arrive later, it still opens.
  useEffect(() => {
    if (!opening) return;
    const slow = setTimeout(() => { setOpening(null); setStalled(true); }, SLOW_MS);
    return () => clearTimeout(slow);
  }, [opening]);

  // Escape or the close button while a page is still opening means staying here, so the pending visit is replaced.
  const closeMenu = () => {
    if (visit.to) {
      visit.to = null;
      router.replace(window.location.pathname + window.location.search + window.location.hash, { scroll: false });
    }
    setOpening(null);
    setStalled(false);
    setMobileOpen(false);
    place(menuTriggerRef.current);
  };
  const closeMenuRef = useRef(closeMenu);
  closeMenuRef.current = closeMenu;

  const choose = (event: React.MouseEvent<HTMLAnchorElement>, href = event.currentTarget.pathname) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (pathname === href) {
      setMobileOpen(false);
      place(menuTriggerRef.current);
      return;
    }
    visit.to = href;
    setStalled(false);
    setOpening(href);
  };

  // While the sheet is open: lock page scroll and allow Escape to close it.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const covered = Array.from(document.querySelectorAll<HTMLElement>("main, footer")).filter((node) => !node.inert);
    covered.forEach((node) => { node.inert = true; });
    place(menuRef.current?.querySelector<HTMLAnchorElement>("a[href]"));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenuRef.current();
      }
      if (event.key === "Tab") {
        const items = [
          menuTriggerRef.current,
          ...Array.from(
            menuRef.current?.querySelectorAll<HTMLElement>(
              "a[href],button:not([disabled])",
            ) ?? [],
          ),
        ].filter((item): item is HTMLElement => Boolean(item));
        const first = items[0];
        const end = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          place(end);
        } else if (!event.shiftKey && document.activeElement === end) {
          event.preventDefault();
          place(first);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      covered.forEach((node) => { node.inert = false; });
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b bg-white transition-colors duration-200 ${isScrolled ? "border-mk-navy" : "border-mk-rule"}`}
    >
      <nav
        aria-label="Primary"
        className="mk-frame flex h-16 items-stretch justify-between md:h-20"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center self-center"
          aria-label="MK Fraud Insights home"
        >
          <Image
            src="/logo.png"
            width={944}
            height={264}
            alt="MK Fraud Insights"
            priority
            className="h-8 w-auto md:h-10"
          />
        </Link>

        <div className="hidden items-stretch gap-8 xl:flex">
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center text-[15px] transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] hover:text-mk-navy hover:after:bg-mk-navy ${active ? "font-medium text-mk-navy after:bg-mk-navy" : "text-mk-muted"}`}
              >
                {link.name}
              </Link>
            );
          })}
          <Link
            href="/contact"
            onClick={() =>
              trackEvent("cta_click", {
                cta_name: "speak_to_mk",
                placement: "navbar",
              })
            }
            className="mk-action ml-2 self-center !min-h-11 !py-2"
          >
            Speak to MK
          </Link>
        </div>

        <button
          ref={menuTriggerRef}
          type="button"
          className="-mr-2 flex h-12 w-12 items-center self-center justify-center rounded-brand text-mk-navy hover:bg-mk-field xl:hidden"
          onClick={() => (mobileOpen ? closeMenu() : setMobileOpen(true))}
          aria-expanded={mobileOpen}
          aria-controls={menuId}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? (
            <X className="h-6 w-6" strokeWidth={1.5} />
          ) : (
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          )}
        </button>
      </nav>

      {mobileOpen ? (
        <div
          ref={menuRef}
          id={menuId}
          className={`${motion.arrive} fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col overflow-y-auto border-t border-mk-navy bg-white md:top-20 xl:hidden`}
        >
          <ul className="px-5 pt-2 sm:px-6">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <li key={link.name} className="border-b border-mk-line">
                  <Link
                    href={link.href}
                    onClick={(event) => choose(event, link.href)}
                    aria-current={active ? "page" : undefined}
                    className="flex min-h-16 items-center justify-between py-3 text-2xl text-mk-navy"
                  >
                    {link.name}
                    {opening === link.href
                      ? <span className="text-base text-mk-muted">Opening…</span>
                      : <MkMark name="arrow" className={`h-5 w-5 ${active ? "text-mk-accent" : "text-mk-muted"}`} />}
                  </Link>
                </li>
              );
            })}
          </ul>
          <p role="status" className={stalled ? "px-5 py-4 text-base text-mk-navy sm:px-6" : "sr-only"}>
            {opening ? "Opening the page." : stalled ? "The page has not opened yet. Check your connection, then choose it again." : ""}
          </p>
          <div className="mt-auto grid gap-3 border-t border-mk-rule bg-mk-field px-5 pb-8 pt-6 sm:px-6">
            <Link
              href="/score/start"
              onClick={(event) => {
                trackEvent("cta_click", {
                  cta_name: "assess_your_organisation",
                  placement: "navbar_mobile",
                });
                choose(event);
              }}
              className="mk-action"
            >
              {opening?.startsWith("/score") ? "Opening…" : "Assess your organisation"}{" "}
              <MkMark name="arrow" className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              onClick={(event) => {
                trackEvent("cta_click", {
                  cta_name: "speak_to_mk",
                  placement: "navbar_mobile",
                });
                choose(event, "/contact");
              }}
              className="mk-action"
              data-tone="secondary"
            >
              {opening === "/contact" ? "Opening…" : "Speak to MK"}
            </Link>
            <a
              href="mailto:hello@mkfraud.co.za"
              className="flex min-h-11 items-center justify-center text-base text-mk-muted"
            >
              hello@mkfraud.co.za
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
