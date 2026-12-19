"use client";

import { List, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import type { StringKey } from "@/lib/copy";
import { useT } from "@/lib/useT";
import { AuthMenu } from "./AuthMenu";
import { HealthDot } from "./HealthDot";
import { ThemeToggle } from "./Toggles";

const LINKS: { href: string; key: StringKey }[] = [
  { href: "/ipos", key: "nav.ipos" },
  { href: "/how-it-works", key: "nav.how" },
  { href: "/build", key: "nav.build" },
  { href: "/lab", key: "nav.lab" },
  { href: "/about", key: "nav.about" },
];

/** Over the charcoal hero the bar borrows the band's colours, so children keep using text/muted/rule. */
const BAND_TOKENS = {
  "--text": "var(--on-band)",
  "--text-muted": "var(--on-band-muted)",
  "--rule": "rgba(255, 255, 255, 0.08)",
} as CSSProperties;

/** The Vidura logo. The ivory version shows on ink (the hero band and dark theme), the ink version on paper. */
function Wordmark({ onInk }: { onInk: boolean }) {
  return (
    <Link href="/" aria-label="Vidura, home" className="group flex h-16 items-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img
        src="/logos/vidura-logo.svg"
        alt=""
        width={116}
        height={34}
        className={`h-[34px] w-auto transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-px ${onInk ? "hidden" : "block dark:hidden"}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- small static SVG */}
      <img
        src="/logos/vidura-logo-dark.svg"
        alt=""
        width={116}
        height={34}
        className={`h-[34px] w-auto transition-transform duration-500 ease-[var(--ease-out)] group-hover:-translate-y-px ${onInk ? "block" : "hidden dark:block"}`}
      />
    </Link>
  );
}

/** Pages that open on an ink section. All but the home page have more of them further down. */
const INK_PAGES = new Set(["/", "/how-it-works", "/build", "/lab", "/about"]);

/** True while an ink section is under the bar. On the home page only the hero counts. */
function useOverInk(path: string): boolean {
  const ink = INK_PAGES.has(path);
  const [over, setOver] = useState(true);
  useEffect(() => {
    if (!ink) return;
    const bands = Array.from(document.querySelectorAll(path === "/" ? "main section:first-of-type" : "main section.bg-band")).slice(0, path === "/" ? 1 : undefined);
    const under = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.top <= 66 && r.bottom > 56;
    };
    const update = () => setOver(window.scrollY < 8 || !bands.length || bands.some(under));
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ink, path]);
  return ink && over;
}

export function NavBar() {
  const { t } = useT();
  const path = usePathname();
  const band = useOverInk(path);
  // The menu is open only for the route it was opened on, so navigating closes it.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === path;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenFor(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const active = (href: string) => path === href || path.startsWith(`${href}/`);
  const link = (l: (typeof LINKS)[number]) => (
    <Link
      key={l.href}
      href={l.href}
      aria-current={active(l.href) ? "page" : undefined}
      className={`group/l relative flex h-11 items-center px-3.5 text-[0.95rem] transition-colors duration-200 ${
        active(l.href) ? "font-medium text-text" : "text-muted hover:text-text"
      } after:absolute after:inset-x-3.5 after:bottom-[9px] after:h-[2px] after:origin-left after:rounded-full after:bg-stamp after:transition-transform after:duration-500 after:ease-[var(--ease-out)] ${
        active(l.href) ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
      }`}
    >
      {t(l.key)}
    </Link>
  );
  const cta = path !== "/upload" && (
    <Link
      href="/upload"
      className={`inline-flex h-10 items-center rounded-full px-5 text-sm font-semibold transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-out)] hover:-translate-y-px active:scale-[0.97] ${
        band ? "bg-stamp text-on-accent hover:bg-[var(--stamp-hover)]" : "bg-text text-bg hover:bg-stamp hover:text-on-accent"
      }`}
    >
      {t("nav.analyse")}
    </Link>
  );

  return (
    <header
      style={band ? BAND_TOKENS : undefined}
      className={`sticky top-0 z-40 border-b px-4 transition-[background-color,border-color] duration-200 md:px-0 ${
        band ? "border-transparent bg-band" : "border-rule bg-bg/85 backdrop-blur-md supports-[not(backdrop-filter:blur(1px))]:bg-bg"
      }`}
    >
      <div className="mx-auto w-full max-w-[1200px] md:px-8">
        <nav aria-label="Main" className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-6">
            <Wordmark onInk={band} />
            <div className="hidden items-center md:flex">{LINKS.map(link)}</div>
          </div>
          <div className="flex items-center gap-1">
            <HealthDot />
            <span className="hidden md:inline-flex">
              <ThemeToggle />
            </span>
            <AuthMenu />
            <span className="ml-1 hidden md:inline-flex">{cta}</span>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center text-text md:hidden"
              aria-label={open ? t("nav.close") : t("nav.menu")}
              aria-expanded={open}
              onClick={() => setOpenFor(open ? null : path)}
            >
              {open ? <X size={22} /> : <List size={22} />}
            </button>
          </div>
        </nav>
      </div>
      {open && (
        <div className="mx-auto max-w-[1200px] border-t border-rule py-2 md:hidden">
          {LINKS.map(link)}
          <div className="flex items-center justify-between border-t border-rule pt-2">
            <ThemeToggle />
            {cta}
          </div>
        </div>
      )}
    </header>
  );
}
