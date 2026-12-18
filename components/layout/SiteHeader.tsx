"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Menu, Search, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { JournalEmblem } from "@/components/ui/JournalEmblem";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SearchDialog } from "@/components/layout/SearchDialog";

function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/" || pathname === "";
  if (href === "/issues/") {
    return pathname === "/issues" || pathname === "/issues/";
  }
  return pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [scrolled, setScrolled] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-[#D4A024] focus:px-4 focus:py-2.5 focus:font-sans focus:text-sm focus:font-bold focus:text-[#11193D] focus:shadow-lg"
      >
        Skip to main content
      </a>

      <header
        className={cn(
          "no-print sticky top-0 z-40 w-full border-b transition-all duration-300 backdrop-blur-xl",
          scrolled
            ? "border-[#D4A024] bg-[#10183B]/95 shadow-[0_8px_28px_-10px_rgba(10,15,40,0.6)] dark:bg-[#080C1C]/95"
            : "border-[#D4A024]/60 bg-gradient-to-r from-[#11193D]/88 via-[#1B2A6B]/85 to-[#142054]/88 dark:from-[#090E22]/88 dark:via-[#11193D]/85 dark:to-[#090E22]/88"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-6 transition-all duration-200",
            scrolled ? "py-2" : "py-3"
          )}
        >
          <Link
            href="/"
            aria-label="IJMSH Home"
            className="shrink-0 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-[#F0C765]"
          >
            <JournalEmblem size="sm" inverted />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1 backdrop-blur-sm"
          >
            {NAV_LINKS.map((link) => {
              const active = isActiveRoute(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg px-3 lg:px-4 py-1.5 font-sans text-[13px] lg:text-sm font-medium transition-all duration-150",
                    active
                      ? "bg-[#D4A024] text-[#11193D] font-bold shadow-sm"
                      : "text-[#E6EBF8] hover:bg-white/10 hover:text-[#F0C765]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search published and submitted articles (Ctrl+K)"
              title="Search (Ctrl+K)"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-2.5 sm:px-3 font-sans text-sm text-[#EAEEF9] transition-colors hover:border-[#E0B24A] hover:bg-white/15 hover:text-[#F0C765] cursor-pointer"
            >
              <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden lg:inline">Search</span>
              <kbd className="hidden xl:inline-block rounded border border-white/20 bg-black/20 px-1.5 py-0.5 text-[10px] font-medium text-[#D0D7EC]">
                ⌘K
              </kbd>
            </button>

            <ThemeToggle inverted />

            <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogPrimitive.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  aria-expanded={mobileOpen}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:border-[#E0B24A] hover:bg-white/15 md:hidden cursor-pointer"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
              </DialogPrimitive.Trigger>

              <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs md:hidden" />
                <DialogPrimitive.Content
                  aria-label="Mobile navigation"
                  className="fixed inset-y-0 right-0 z-50 flex w-[min(86vw,340px)] flex-col border-l border-[#D4A024]/50 bg-[#11193D] p-5 text-white shadow-2xl focus:outline-none md:hidden"
                >
                  <div className="flex items-center justify-between border-b border-white/15 pb-3">
                    <DialogPrimitive.Title className="font-sans text-base font-bold text-[#FCE8B2] dark:text-[#F0C765]">
                      IJMSH
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="sr-only">
                      Site navigation links
                    </DialogPrimitive.Description>
                    <DialogPrimitive.Close
                      aria-label="Close navigation menu"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-[#F0C765] cursor-pointer"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </DialogPrimitive.Close>
                  </div>

                  <nav
                    aria-label="Mobile navigation links"
                    className="mt-4 flex flex-1 flex-col gap-1.5 overflow-y-auto"
                  >
                    {NAV_LINKS.map((link) => {
                      const active = isActiveRoute(pathname, link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 font-sans text-base font-medium transition-colors",
                            active
                              ? "bg-[#D4A024] text-[#11193D] font-bold"
                              : "text-[#EAEEF9] hover:bg-white/10 hover:text-[#F0C765]"
                          )}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </nav>
                </DialogPrimitive.Content>
              </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
          </div>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
