"use client";

import { IconBrandInstagram } from "@tabler/icons-react";
import { ChevronDown, Menu, X } from "lucide-react";
import { Oxanium } from "next/font/google";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { cn } from "@/lib/utils";

import { instagramUrl, navItems } from "./links";

const oxanium = Oxanium({ subsets: ["latin"], weight: "700" });

const HOVER_CLOSE_DELAY_MS = 150;

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-navy";

const block = cn(
  "flex items-center justify-center border-b-4 border-transparent bg-brand-navy px-4 text-center font-semibold text-brand-white transition-colors hover:border-brand-red motion-reduce:transition-none",
  focusRing,
);

type Dropdown = { openId: string | null; switching: boolean };

const closed: Dropdown = { openId: null, switching: false };

export function PublicNavbar() {
  const [dropdown, setDropdown] = useState<Dropdown>(closed);
  const [menuOpen, setMenuOpen] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const pointerType = useRef("");

  function show(id: string) {
    window.clearTimeout(closeTimer.current);
    setDropdown((previous) => {
      if (previous.openId === id) return previous;
      return { openId: id, switching: previous.openId !== null };
    });
  }

  function hide() {
    window.clearTimeout(closeTimer.current);
    setDropdown(closed);
  }

  function hideAll() {
    hide();
    setMenuOpen(false);
    setSection(null);
  }

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  useEffect(() => {
    if (!dropdown.openId && !menuOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (headerRef.current?.contains(document.activeElement)) {
        const trigger = menuOpen
          ? menuButtonRef.current
          : document.getElementById(`nav-trigger-${dropdown.openId}`);
        trigger?.focus();
      }
      hideAll();
    }

    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) hideAll();
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  });

  return (
    <header
      ref={headerRef}
      className="relative z-50 border-b border-brand-navy/15 bg-brand-white text-brand-navy"
    >
      <div className="flex h-20 items-center justify-between px-6 md:grid md:grid-cols-[1fr_auto_1fr] md:px-10 lg:px-14">
        <Link
          href="/"
          aria-label="CPL home"
          onClick={hideAll}
          className={cn(
            oxanium.className,
            "justify-self-start text-4xl leading-none",
            focusRing,
          )}
        >
          CPL
        </Link>

        <nav aria-label="Main" className="hidden h-full md:block">
          <ul className="flex h-full gap-6 lg:gap-11">
            {navItems.map((item) => {
              if (!("links" in item)) {
                return (
                  <li key={item.href} className="flex">
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={hideAll}
                      className={cn(
                        "flex items-center font-semibold hover:text-brand-red",
                        focusRing,
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const open = dropdown.openId === item.id;
              const panelId = `nav-panel-${item.id}`;
              return (
                <li
                  key={item.id}
                  className="flex"
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") show(item.id);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== "mouse") return;
                    window.clearTimeout(closeTimer.current);
                    closeTimer.current = window.setTimeout(
                      hide,
                      HOVER_CLOSE_DELAY_MS,
                    );
                  }}
                  onBlur={(event) => {
                    const next = event.relatedTarget;
                    if (next && !event.currentTarget.contains(next)) hide();
                  }}
                >
                  <button
                    type="button"
                    id={`nav-trigger-${item.id}`}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onPointerDown={(event) => {
                      pointerType.current = event.pointerType;
                    }}
                    onClick={(event) => {
                      // Hover already opened it for a mouse, so a click must
                      // not toggle it shut. Keyboard clicks have no detail.
                      const mouse =
                        event.detail > 0 && pointerType.current === "mouse";
                      if (mouse || !open) show(item.id);
                      else hide();
                    }}
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowDown") return;
                      event.preventDefault();
                      flushSync(() => show(item.id));
                      document
                        .querySelector<HTMLElement>(`#${panelId} a`)
                        ?.focus();
                    }}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 font-semibold",
                      open && "text-brand-red",
                      focusRing,
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "size-4 transition-transform duration-300 motion-reduce:transition-none",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  <Collapse
                    id={panelId}
                    open={open}
                    instant={dropdown.switching}
                    className="absolute inset-x-0 top-full bg-brand-white"
                  >
                    <ul className="grid grid-cols-3 gap-4 border-b border-brand-navy/15 px-10 pt-2 pb-10 lg:px-14">
                      {item.links.map((link) => (
                        <li key={link.href} className="grid">
                          <Link
                            href={link.href}
                            prefetch={false}
                            onClick={hideAll}
                            className={cn(block, "h-20")}
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Collapse>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="CPL on Instagram"
            className={cn(
              "flex size-11 items-center justify-center hover:text-brand-red",
              focusRing,
            )}
          >
            <IconBrandInstagram aria-hidden className="size-8" stroke={1.75} />
          </a>
          <button
            type="button"
            ref={menuButtonRef}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="nav-mobile"
            onClick={() => {
              setMenuOpen(!menuOpen);
              setSection(null);
            }}
            className={cn(
              "flex size-11 cursor-pointer items-center justify-center md:hidden",
              focusRing,
            )}
          >
            {menuOpen ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>

      <Collapse
        id="nav-mobile"
        open={menuOpen}
        className="absolute inset-x-0 top-full bg-brand-white md:hidden"
      >
        <nav
          aria-label="Mobile"
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-b border-brand-navy/15 px-6 pb-6"
        >
          <ul>
            {navItems.map((item) => {
              if (!("links" in item)) {
                return (
                  <li key={item.href} className="border-t border-brand-navy/15">
                    <Link
                      href={item.href}
                      prefetch={false}
                      onClick={hideAll}
                      className={cn(
                        "flex h-14 items-center font-semibold",
                        focusRing,
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const open = section === item.id;
              return (
                <li key={item.id} className="border-t border-brand-navy/15">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`nav-section-${item.id}`}
                    onClick={() => setSection(open ? null : item.id)}
                    className={cn(
                      "flex h-14 w-full items-center justify-between font-semibold",
                      open && "text-brand-red",
                      focusRing,
                    )}
                  >
                    {item.label}
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "size-4 transition-transform duration-300 motion-reduce:transition-none",
                        open && "rotate-180",
                      )}
                    />
                  </button>
                  <Collapse id={`nav-section-${item.id}`} open={open}>
                    <ul className="grid gap-2 pb-4">
                      {item.links.map((link) => (
                        <li key={link.href} className="grid">
                          <Link
                            href={link.href}
                            prefetch={false}
                            onClick={hideAll}
                            className={cn(block, "h-14")}
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Collapse>
                </li>
              );
            })}
          </ul>
        </nav>
      </Collapse>
    </header>
  );
}

/** Animates between zero and content height without measuring the content. */
function Collapse({
  id,
  open,
  instant = false,
  className,
  children,
}: {
  id: string;
  open: boolean;
  instant?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className={cn(
        "grid duration-300 ease-out motion-reduce:transition-none",
        // Visibility only transitions on the way out, so links are focusable
        // as soon as the panel opens.
        open
          ? "visible grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity]"
          : "invisible grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity,visibility]",
        instant && "duration-0",
        className,
      )}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}
