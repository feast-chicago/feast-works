"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { UserAvatar, UserButton, useUser } from "@clerk/nextjs";
import {
  BookOpenText,
  ChartBarBig,
  ChevronRight,
  CreditCard,
  DollarSign,
  Ellipsis,
  House,
  LayoutPanelLeft,
  Menu,
  NotebookText,
  Settings2,
  Soup,
  UsersRound,
} from "lucide-react";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { JSX, ReactNode, useState } from "react";
import { Button } from "./ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./ui/drawer";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export function AdminSidebarContainer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <div className="mx-auto flex size-full flex-1 flex-col overflow-hidden md:flex-row bg-sidebar">
        <AdminSidebar isSidebarOpen={open} />
        <main className="w-full h-dvh bg-background md:border-l md:rounded-tl-4xl overflow-x-hidden overflow-y-scroll p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] md:p-10">
          {children}
        </main>
        <BottomNavbar />
      </div>
    </SidebarProvider>
  );
}

type NavItem = {
  label: string;
  href: string;
  icon: JSX.Element;
  subItems?: { label: string; href: string; icon: JSX.Element }[];
};
const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/admin", icon: <House /> },
  { label: "Builder", href: "/admin/builder", icon: <LayoutPanelLeft /> },
  { label: "Users & Patrons", href: "/admin/users", icon: <UsersRound /> },
  {
    label: "Menu Setup",
    href: "/admin/menus",
    icon: <BookOpenText />,
    subItems: [
      {
        label: "Menus & Sections",
        href: "/admin/menus",
        icon: <NotebookText />,
      },
      { label: "Items", href: "/admin/items", icon: <Soup /> },
      { label: "Discounts", href: "/admin/discounts", icon: <DollarSign /> },
    ],
  },
  { label: "Billing", href: "/admin/billing", icon: <CreditCard /> },
  { label: "Reports", href: "/admin/reports", icon: <ChartBarBig /> },
  { label: "Settings", href: "/admin/settings", icon: <Settings2 /> },
];

function AdminSidebar({ isSidebarOpen }: { isSidebarOpen: boolean }) {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const { toggleSidebar } = useSidebar();
  const { user } = useUser();
  const [open, setOpen] = useState(false);

  return (
    <Sidebar collapsible="icon">
      {/* Header */}
      <SidebarHeader>
        <Button
          size="icon"
          variant="ghost"
          className="hover:bg-sidebar-accent"
          onClick={toggleSidebar}
        >
          <Menu />
        </Button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAV_ITEMS.map(({ label, href, icon, subItems }, i) => {
              // Highlight items without subitems as usual.
              // Highlight items with subitems or the subitems themselves if the collapsible list is open.
              const className =
                pathname === href &&
                (!subItems || (subItems && !open))
                  ? "border bg-sidebar-accent border-sidebar-accent-foreground text-sidebar-accent-foreground"
                  : "border border-transparent";

              const sidebarMenuButton =
                subItems && isSidebarOpen ? (
                  <SidebarMenuButton className={className}>
                    {icon}
                    <span className="font-medium">{label}</span>
                    <ChevronRight
                      className={`ml-auto transition-transform duration-200 ${open ? "rotate-90" : "rotate-0"}`}
                    />
                  </SidebarMenuButton>
                ) : (
                  <SidebarMenuButton asChild className={className}>
                    <Link href={href}>
                      {icon}
                      <span className="font-medium">{label}</span>
                    </Link>
                  </SidebarMenuButton>
                );
              const tooltipMenuButton = (
                <Tooltip key={i}>
                  <TooltipTrigger asChild>{sidebarMenuButton}</TooltipTrigger>
                  <TooltipContent side={isMobile ? "top" : "right"}>
                    {label}
                  </TooltipContent>
                </Tooltip>
              );
              const sidebarMenuItem = (
                <SidebarMenuItem key={i}>{sidebarMenuButton}</SidebarMenuItem>
              );
              const tooltipMenuItem = (
                <Tooltip key={i}>
                  <TooltipTrigger asChild>{sidebarMenuItem}</TooltipTrigger>
                  <TooltipContent side={isMobile ? "top" : "right"}>
                    {label}
                  </TooltipContent>
                </Tooltip>
              );
              const collapsibleComponent = (
                <Collapsible key={i} open={open} onOpenChange={setOpen} asChild>
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      {!isMobile && !isSidebarOpen
                        ? tooltipMenuButton
                        : sidebarMenuButton}
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      {subItems && (
                        <SidebarMenuSub>
                          {subItems.map(({ label, href, icon }, i) => (
                            <SidebarMenuSubItem key={i}>
                              <SidebarMenuSubButton
                                asChild
                                className={
                                  pathname === href
                                    ? "border bg-sidebar-accent border-sidebar-accent-foreground text-sidebar-accent-foreground"
                                    : "border border-transparent"
                                }
                              >
                                <Link href={href}>
                                  {icon}
                                  <span className="text-xs">{label}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      )}
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              );

              if (!isMobile && !isSidebarOpen) return tooltipMenuItem;
              else if (subItems) return collapsibleComponent;
              else return sidebarMenuItem;
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* User icon */}
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <UserAvatar />
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

const MAX_TABS = 5;
const tab =
  "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium";

export default function BottomNavbar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const needsMore = NAV_ITEMS.length > MAX_TABS;
  const visible = needsMore ? NAV_ITEMS.slice(0, MAX_TABS - 1) : NAV_ITEMS;
  const overflow = needsMore ? NAV_ITEMS.slice(MAX_TABS - 1) : [];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-sidebar pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {visible.map(({ label, href, icon }, i) => (
        <Link
          key={i}
          href={href}
          aria-current={isActive(href) ? "page" : undefined}
          className={`${tab} ${isActive(href) ? "text-sidebar-primary" : "text-muted-foreground"}`}
        >
          {icon}
          {label}
        </Link>
      ))}

      {/* Always present to hold at least the account menu. */}
      <Drawer open={moreOpen} onOpenChange={setMoreOpen}>
        <DrawerTrigger className={`${tab} text-muted-foreground`}>
          <Ellipsis className="size-5" />
          More
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>More</DrawerTitle>
          </DrawerHeader>
          <div className="grid grid-cols-3 gap-2 p-4">
            {overflow.map(({ label, href, icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMoreOpen(false)}
                className="flex flex-col items-center gap-1 rounded-lg p-3 text-sm hover:bg-accent"
              >
                {icon}
                {label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3 border-t p-4 pb-8">
            <UserButton />
            <span className="text-sm text-muted-foreground">Account</span>
          </div>
        </DrawerContent>
      </Drawer>
    </nav>
  );
}

const HREF = "/admin";
const LOGO_SIZE = 28;

export const Logo = () => {
  return (
    <a
      href={HREF}
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
    >
      <Image
        src="/icon_full.png"
        alt="Logo"
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        className="h-auto"
      />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-secondary whitespace-pre text-black dark:text-white"
      >
        FEAST Works
      </motion.span>
    </a>
  );
};
export const LogoIcon = () => {
  return (
    <a
      href={HREF}
      className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
    >
      <Image
        src="/icon_full.png"
        alt="Logo"
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        className="h-auto"
      />
    </a>
  );
};
