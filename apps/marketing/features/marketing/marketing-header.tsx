"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { IconSvgElement } from "@hugeicons/react";
import {
  Archive01Icon,
  Blockchain03Icon,
  FileSpreadsheetIcon,
  FileSyncIcon,
  Globe02Icon,
  Menu01Icon,
  News01Icon,
  TextStrikethroughIcon,
  UserCheck01Icon,
  UserMultipleIcon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@uprevit/ui/components/common/Icon";
import { Button } from "@uprevit/ui/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@uprevit/ui/components/ui/sheet";
import { cn } from "@uprevit/ui/lib/utils";
import { BrandLogo } from "@uprevit/ui/components/common/BrandLogo";
import { TileRow } from "@uprevit/ui/components/common/TileGrid";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

type ActiveMenu = "platform" | "resources" | null;

interface NavMenuItem {
  title: string;
  description: string;
  href: string;
  icon: IconSvgElement;
}

const PLATFORM_MENU_COLUMNS: [NavMenuItem[], NavMenuItem[]] = [
  [
    {
      title: "Platform overview",
      description: "Departments, projects, roles and governance in one workspace",
      href: "/platform/overview",
      icon: UserMultipleIcon,
    },
    {
      title: "Products & bulk import",
      description: "Seven structured tabs per product plus validated Excel import",
      href: "/platform/products",
      icon: Blockchain03Icon,
    },
    {
      title: "Version control",
      description: "Draft to released timelines with immutable master records",
      href: "/platform/version-control",
      icon: FileSyncIcon,
    },
  ],
  [
    {
      title: "Redlining",
      description: "Automated field-by-field diffs against your master version",
      href: "/platform/redlining",
      icon: TextStrikethroughIcon,
    },
    {
      title: "Approval workflows",
      description: "Cross-functional sign-off across RA, QA and Packaging",
      href: "/platform/approval-workflows",
      icon: UserCheck01Icon,
    },
    {
      title: "Reports & exports",
      description: "Portfolio query reports plus full PDF & Excel product exports",
      href: "/platform/reports-exports",
      icon: Archive01Icon,
    },
  ],
];

const RESOURCES_MENU_ITEMS: NavMenuItem[] = [
  {
    title: "Blog",
    description: "Regulatory updates, how-to guides and product news.",
    href: "/resources/blogs",
    icon: News01Icon,
  },
  {
    title: "Free Tools",
    description: "Browser-based utilities like Label Diff for proof review.",
    href: "/resources/tools",
    icon: Wrench01Icon,
  },
  {
    title: "Templates",
    description: "Audit-ready checklists including FDA QMSR.",
    href: "/resources/templates",
    icon: FileSpreadsheetIcon,
  },
  {
    title: "Standards Glossary",
    description: "Global medical device labeling rules by country.",
    href: "/resources/standards",
    icon: Globe02Icon,
  },
];

const DROPDOWN_PANEL_WIDTH = 632;
const DROPDOWN_VIEWPORT_GUTTER = 16;

const DROPDOWN_PANEL_CLASS =
  "absolute left-0 top-full z-50 mt-2.5 w-[632px] overflow-hidden rounded-xl bg-card p-1 shadow-[0_0_0_1px_rgba(23,23,23,0.08),0_24px_48px_-12px_rgba(23,23,23,0.16),0_8px_16px_-8px_rgba(23,23,23,0.08)] dark:bg-surface-3 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.4),0_16px_40px_rgba(0,0,0,0.6)]";

const ALL_PLATFORM_ITEMS = [
  ...PLATFORM_MENU_COLUMNS[0],
  ...PLATFORM_MENU_COLUMNS[1],
];

const NAV_LINKS = [
  { label: "Pricing", href: "/pricing" },
  { label: "Contact", href: "/contact" },
];

function DropdownMenuItem({
  item,
  onSelect,
}: {
  item: NavMenuItem;
  onSelect: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onSelect}
      data-attr="header-nav"
      className="group/item flex items-start gap-2.5 rounded-lg p-2 outline-none transition-colors duration-150 focus-visible:bg-foreground/[0.035] focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(pointer:fine)]:hover:bg-foreground/[0.035] dark:focus-visible:bg-white/[0.05] dark:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.05]"
    >
      <span className="relative flex size-[52px] shrink-0 items-center justify-center overflow-hidden rounded-sm bg-card shadow-[inset_0_0_0_1px_rgba(23,23,23,0.08)] transition-[background-color,box-shadow] duration-150 group-hover/item:shadow-[inset_0_0_0_1px_rgba(23,23,23,0.14)] dark:bg-surface-2 dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] dark:group-hover/item:bg-surface-4 dark:group-hover/item:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.16),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-2 w-0 border-l border-dashed border-separator transition-colors duration-150 group-hover/item:border-stroke-primary dark:border-white/[0.07] dark:group-hover/item:border-white/[0.12]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-2 w-0 border-l border-dashed border-separator transition-colors duration-150 group-hover/item:border-stroke-primary dark:border-white/[0.07] dark:group-hover/item:border-white/[0.12]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-2 h-0 border-t border-dashed border-separator transition-colors duration-150 group-hover/item:border-stroke-primary dark:border-white/[0.07] dark:group-hover/item:border-white/[0.12]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-2 h-0 border-t border-dashed border-separator transition-colors duration-150 group-hover/item:border-stroke-primary dark:border-white/[0.07] dark:group-hover/item:border-white/[0.12]"
        />
        <Icon
          icon={item.icon}
          size={20}
          strokeWidth={1.8}
          className="relative text-icon transition-colors duration-150 group-hover/item:text-foreground dark:text-muted-foreground dark:group-hover/item:text-foreground"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
        <span className="font-ui text-[13px] font-medium leading-[18px] text-foreground/85 transition-colors duration-150 group-hover/item:text-foreground dark:text-foreground/90 dark:group-hover/item:text-foreground">
          {item.title}
        </span>
        <span className="font-ui text-[12px] leading-[16.5px] text-muted-foreground">
          {item.description}
        </span>
      </span>
    </Link>
  );
}

function MobileMenuSection({
  label,
  items,
  onSelect,
  bordered = false,
}: {
  label: string;
  items: NavMenuItem[];
  onSelect: () => void;
  bordered?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1",
        bordered && "border-t border-separator pt-4",
      )}
    >
      <div className="mb-1.5 px-2 font-ui tabular-nums text-caption uppercase tracking-label text-muted-foreground">
        {label}
      </div>
      {items.map((item) => (
        <Link
          key={item.title}
          href={item.href}
          onClick={onSelect}
          data-attr="header-nav"
          className="flex items-start gap-3 rounded-md px-2 py-2.5 outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-sm border border-stroke-primary bg-card text-icon dark:bg-surface-2">
            <Icon icon={item.icon} size={16} strokeWidth={1.8} />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-ui text-body-m font-medium text-foreground">
              {item.title}
            </span>
            <span className="font-ui text-label leading-snug text-muted-foreground">
              {item.description}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export interface MarketingHeaderProps {
  inTileGrid?: boolean;
}

export default function MarketingHeader({
  inTileGrid = false,
}: MarketingHeaderProps) {
  const pathname = usePathname();
  const reduceMotion = usePrefersReducedMotion();
  const [activeMenu, setActiveMenu] = React.useState<ActiveMenu>(null);
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [panelX, setPanelX] = React.useState(0);
  const [menuDirection, setMenuDirection] = React.useState(1);
  const menusRef = React.useRef<HTMLDivElement>(null);
  const platformTriggerRef = React.useRef<HTMLButtonElement>(null);
  const resourcesTriggerRef = React.useRef<HTMLButtonElement>(null);
  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  React.useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setActiveMenu(null);
    setIsMobileNavOpen(false);
  }

  React.useEffect(() => {
    if (!activeMenu) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        const trigger =
          activeMenu === "platform"
            ? platformTriggerRef.current
            : resourcesTriggerRef.current;
        setActiveMenu(null);
        trigger?.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menusRef.current?.contains(target)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [activeMenu]);

  const cancelCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const positionPanel = React.useCallback((menu: Exclude<ActiveMenu, null>) => {
    const trigger =
      menu === "platform" ? platformTriggerRef.current : resourcesTriggerRef.current;
    const container = menusRef.current;
    if (!trigger || !container) return;
    const triggerRect = trigger.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    const desiredLeft =
      triggerRect.left + triggerRect.width / 2 - DROPDOWN_PANEL_WIDTH / 2;
    const maxLeft =
      window.innerWidth - DROPDOWN_VIEWPORT_GUTTER - DROPDOWN_PANEL_WIDTH;
    const left = Math.max(
      DROPDOWN_VIEWPORT_GUTTER,
      Math.min(desiredLeft, maxLeft),
    );
    setPanelX(left - containerRect.left);
    setMenuDirection(menu === "resources" ? 1 : -1);
  }, []);

  const openMenu = React.useCallback(
    (menu: Exclude<ActiveMenu, null>) => {
      cancelCloseTimer();
      positionPanel(menu);
      setActiveMenu(menu);
    },
    [cancelCloseTimer, positionPanel],
  );

  const toggleMenu = React.useCallback(
    (menu: Exclude<ActiveMenu, null>) => {
      cancelCloseTimer();
      positionPanel(menu);
      setActiveMenu((prev) => (prev === menu ? null : menu));
    },
    [cancelCloseTimer, positionPanel],
  );

  const scheduleCloseMenu = React.useCallback(() => {
    cancelCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 120);
  }, [cancelCloseTimer]);

  React.useEffect(() => {
    return () => cancelCloseTimer();
  }, [cancelCloseTimer]);

  const panelSpring = reduceMotion
    ? { duration: 0.01 }
    : { type: "spring" as const, duration: 0.32, bounce: 0 };
  const panelFade = {
    duration: reduceMotion ? 0.12 : 0.18,
    ease: [0.23, 1, 0.32, 1] as const,
  };
  const contentOffset = reduceMotion ? 0 : 24;

  const triggerBaseClass =
    "inline-flex h-[30px] cursor-pointer items-center gap-1 rounded-sm px-2.5 font-ui text-[13px] font-medium leading-4 outline-none transition-[color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]";

  const triggerInactiveClass =
    "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground";

  const triggerActiveClass = "text-foreground";

  const row = (
    <TileRow
      as="header"
      className={cn(
        "sticky top-0 z-50 h-14 transition-[box-shadow] duration-200",
        isScrolled && "shadow-[0_1px_0_var(--grid)]",
      )}
      railClassName={cn(
        "transition-colors duration-200",
        isScrolled && "bg-tile/90 backdrop-blur-md",
      )}
      centerClassName={cn(
        "flex items-center px-5 sm:px-8 lg:px-10 transition-colors duration-200",
        isScrolled && "bg-tile/90 backdrop-blur-md",
      )}
    >
      <div className="flex h-14 w-full items-center justify-between gap-4">
        <Link
          href="/"
          data-attr="header-logo"
          className="inline-flex shrink-0 items-center rounded-md outline-none transition-transform duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
          aria-label="Uprevit home"
        >
          <BrandLogo size="xs" />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 md:flex"
        >
          <div
            ref={menusRef}
            className="relative flex items-center gap-0.5"
            onMouseEnter={cancelCloseTimer}
            onMouseLeave={scheduleCloseMenu}
          >
            <button
              ref={platformTriggerRef}
              type="button"
              aria-expanded={activeMenu === "platform"}
              aria-controls="nav-dropdown-panel"
              onMouseEnter={() => openMenu("platform")}
              onClick={() => toggleMenu("platform")}
              className={cn(
                triggerBaseClass,
                activeMenu === "platform" ||
                  (!activeMenu && pathname.startsWith("/platform"))
                  ? triggerActiveClass
                  : triggerInactiveClass,
              )}
            >
              Platform
            </button>

            <button
              ref={resourcesTriggerRef}
              type="button"
              aria-expanded={activeMenu === "resources"}
              aria-controls="nav-dropdown-panel"
              onMouseEnter={() => openMenu("resources")}
              onClick={() => toggleMenu("resources")}
              className={cn(
                triggerBaseClass,
                activeMenu === "resources" ||
                  (!activeMenu && pathname.startsWith("/resources"))
                  ? triggerActiveClass
                  : triggerInactiveClass,
              )}
            >
              Resources
            </button>

            <AnimatePresence>
              {activeMenu && (
                <motion.div
                  key="nav-dropdown-panel"
                  id="nav-dropdown-panel"
                  aria-label={
                    activeMenu === "platform" ? "Platform pages" : "Resources pages"
                  }
                  layout
                  className={DROPDOWN_PANEL_CLASS}
                  style={{ transformOrigin: "top center" }}
                  initial={
                    reduceMotion
                      ? { opacity: 0, x: panelX }
                      : { opacity: 0, x: panelX, y: -4, scale: 0.96 }
                  }
                  animate={{ opacity: 1, x: panelX, y: 0, scale: 1 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -3, scale: 0.97 }
                  }
                  transition={{
                    layout: panelSpring,
                    x: panelSpring,
                    opacity: panelFade,
                    y: panelFade,
                    scale: panelFade,
                  }}
                >
                  <AnimatePresence
                    mode="popLayout"
                    initial={false}
                    custom={menuDirection}
                  >
                    <motion.div
                      key={activeMenu}
                      layout
                      custom={menuDirection}
                      variants={{
                        enter: (direction: number) => ({
                          opacity: 0,
                          x: direction * contentOffset,
                        }),
                        center: { opacity: 1, x: 0 },
                        exit: (direction: number) => ({
                          opacity: 0,
                          x: direction * -contentOffset,
                        }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={{ layout: panelSpring, x: panelSpring, opacity: panelFade }}
                      className="grid grid-cols-2 gap-1"
                    >
                      {activeMenu === "platform"
                        ? PLATFORM_MENU_COLUMNS.map((column, colIndex) => (
                            <div key={colIndex} className="flex flex-col gap-1">
                              {column.map((item) => (
                                <DropdownMenuItem
                                  key={item.title}
                                  item={item}
                                  onSelect={() => setActiveMenu(null)}
                                />
                              ))}
                            </div>
                          ))
                        : RESOURCES_MENU_ITEMS.map((item) => (
                            <DropdownMenuItem
                              key={item.title}
                              item={item}
                              onSelect={() => setActiveMenu(null)}
                            />
                          ))}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {NAV_LINKS.map((link) => {
            const isActive = pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                data-attr="header-nav"
                className={cn(
                  "inline-flex h-[30px] items-center rounded-sm px-2.5 font-ui text-[13px] font-medium leading-4 outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? triggerActiveClass
                    : triggerInactiveClass,
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact?topic=demo"
            data-attr="header-book-demo"
            className="hidden h-[30px] items-center gap-1.5 rounded-sm border border-primary-700 bg-primary px-3 font-ui text-[12.5px] font-medium leading-4 text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-[background-color,box-shadow,transform] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] active:bg-primary-700 sm:inline-flex [@media(hover:hover)_and_(pointer:fine)]:hover:bg-primary-hover [@media(hover:hover)_and_(pointer:fine)]:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_6px_16px_-6px_rgba(127,34,254,0.55)]"
          >
            Book a demo
          </Link>

          <div className="md:hidden">
            <Sheet open={isMobileNavOpen} onOpenChange={setIsMobileNavOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="size-8 rounded-md border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.96] dark:border-edge-2 dark:bg-surface-2"
                  aria-label="Open navigation menu"
                >
                  <Icon icon={Menu01Icon} size={16} strokeWidth={1.8} />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="z-95 w-full max-w-none overflow-y-auto border-l border-border bg-background px-0 sm:max-w-sm"
              >
                <SheetHeader className="border-b border-separator px-5 py-4 text-left">
                  <SheetTitle className="flex items-center">
                    <BrandLogo size="sm" />
                  </SheetTitle>
                </SheetHeader>

                <div className="flex flex-col gap-5 px-5 py-5">
                  <MobileMenuSection
                    label="Platform"
                    items={ALL_PLATFORM_ITEMS}
                    onSelect={() => setIsMobileNavOpen(false)}
                  />

                  <MobileMenuSection
                    label="Resources"
                    items={RESOURCES_MENU_ITEMS}
                    onSelect={() => setIsMobileNavOpen(false)}
                    bordered
                  />

                  <div className="flex flex-col gap-1 border-t border-separator pt-4">
                    {NAV_LINKS.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsMobileNavOpen(false)}
                        data-attr="header-nav"
                        className="flex h-10 items-center rounded-md px-3 font-ui text-body-m font-medium text-foreground outline-none transition-colors duration-150 hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>

                  <div className="border-t border-separator pt-4">
                    <Link
                      href="/contact?topic=demo"
                      onClick={() => setIsMobileNavOpen(false)}
                      data-attr="header-mobile-book-demo"
                      className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-primary-700 bg-primary px-4 font-ui text-body-m font-medium text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
                    >
                      Book a demo
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </TileRow>
  );

  if (inTileGrid) {
    return row;
  }

  return (
    <div className="sticky top-0 z-50 w-full bg-card dark:bg-background">
      <div className="w-full bg-grid p-px">{row}</div>
    </div>
  );
}
