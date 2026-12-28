"use client";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useIsMobile } from "@/hooks/use-mobile";
import { toProperCase } from "@/lib/utils";
import {
  BookOpenText,
  ChevronDown,
  DollarSign,
  NotebookText,
  Plus,
  Soup,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSelectedLayoutSegment } from "next/navigation";
import {
  Dispatch,
  JSX,
  ReactNode,
  SetStateAction,
  useState,
  useTransition,
} from "react";

export default function MenuSetupHeader() {
  const pathname = usePathname();
  const segment = useSelectedLayoutSegment();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [item, setItem] = useState<MenuSetupDrawerProps["item"]>();

  const handleOpenDrawer = () => {
    setIsMenuOpen(false);
    // Next frame lets the dropdown finish closing before the drawer mounts
    requestAnimationFrame(() => setIsDrawerOpen(true));
  };

  const menuSetupNavItems: {
    label: string;
    href: string;
    icon: JSX.Element;
  }[] = [
    {
      label: "Menus & Sections",
      href: "/admin/menus",
      icon: <NotebookText />,
    },
    { label: "Items", href: "/admin/items", icon: <Soup /> },
    { label: "Discounts", href: "/admin/discounts", icon: <DollarSign /> },
  ];

  const dropdownItems: {
    drawerContent: ReactNode;
    icon: JSX.Element;
    item: MenuSetupDrawerProps["item"];
  }[] = [
    { drawerContent: <>menu...</>, icon: <BookOpenText />, item: "menu" },
    { drawerContent: <>section...</>, icon: <NotebookText />, item: "section" },
    { drawerContent: <>item...</>, icon: <Soup />, item: "item" },
    { drawerContent: <>discount...</>, icon: <DollarSign />, item: "discount" },
  ];

  const getDrawerContentByItem = (
    targetItem: MenuSetupDrawerProps["item"],
  ): ReactNode => {
    const target = dropdownItems.filter((item) => item.item === targetItem)[0];
    return target.drawerContent || <>No content found.</>;
  };

  return (
    <div className="flex justify-between items-baseline">
      <span className="flex flex-col gap-2">
        <h1 className="font-secondary text-4xl">
          {segment === "menus" ? "Menus & Sections" : toProperCase(segment)}
        </h1>
        <ButtonGroup>
          {menuSetupNavItems.map(({ label, href, icon }) => (
            <Button
              asChild
              variant={pathname === href ? "default" : "outline"}
              size="xs"
              key={href}
            >
              <Link href={href}>
                {icon}
                {label}
              </Link>
            </Button>
          ))}
        </ButtonGroup>
      </span>

      <ButtonGroup>
        <Button
          onClick={(e) => {
            switch (segment) {
              case "menus":
                setItem("menu");
                break;
              case "items":
                setItem("item");
                break;
              case "discounts":
                setItem("discount");
                break;
              default:
                setItem("menu");
                break;
            }

            e.preventDefault();
            handleOpenDrawer();
          }}
        >
          <Plus /> Add
        </Button>
        <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button className="pl-2!">
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuGroup>
              {dropdownItems.map(({ icon, item }, i) => (
                <DropdownMenuItem
                  key={i}
                  onClick={(e) => {
                    e.preventDefault();
                    setItem(item);
                    handleOpenDrawer();
                  }}
                >
                  {icon}
                  {toProperCase(item)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>

      {item && (
        <MenuSetupDrawer
          action="create"
          item={item}
          isDrawerOpenAction={isDrawerOpen}
          setIsDrawerOpenAction={setIsDrawerOpen}
        >
          {getDrawerContentByItem(item)}
        </MenuSetupDrawer>
      )}
    </div>
  );
}

interface MenuSetupDrawerProps {
  action: "create" | "read" | "update" | "delete";
  item: "menu" | "section" | "item" | "discount";
  children: ReactNode;
  isDrawerOpenAction: boolean;
  setIsDrawerOpenAction: Dispatch<SetStateAction<boolean>>;
}

function MenuSetupDrawer({
  action,
  item,
  children,
  isDrawerOpenAction,
  setIsDrawerOpenAction,
}: MenuSetupDrawerProps) {
  const isMobile = useIsMobile();

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  let actionVerb: {
    infinitive: string;
    presentParticiple: string;
    pastParticiple: string;
  };

  switch (action) {
    case "create":
      actionVerb = {
        infinitive: "Add",
        presentParticiple: "Adding",
        pastParticiple: "Added",
      };
      break;
    case "read":
      actionVerb = {
        infinitive: "View",
        presentParticiple: "Viewing",
        pastParticiple: "Viewed",
      };
      break;
    case "update":
      actionVerb = {
        infinitive: "Edit",
        presentParticiple: "Updating",
        pastParticiple: "Updating",
      };
      break;
    case "delete":
      actionVerb = {
        infinitive: "Delete",
        presentParticiple: "Deleting",
        pastParticiple: "Deleted",
      };
      break;
  }

  return (
    <Drawer
      open={isDrawerOpenAction}
      onOpenChange={setIsDrawerOpenAction}
      direction={isMobile ? "bottom" : "right"}
    >
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[50vh] flex flex-col gap-5 p-5">
        <DrawerHeader className="-p-5">
          <DrawerTitle className="text-xl font-bold">
            {actionVerb.infinitive} {item}
          </DrawerTitle>
        </DrawerHeader>
        {children}
        <DrawerFooter className="-p-5">
          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            variant="secondary"
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault();
            }}
          >
            {isPending && <Spinner />}{" "}
            {isPending ? actionVerb.presentParticiple : actionVerb.infinitive}
            {isPending && "..."}
          </Button>
          <DrawerClose asChild>
            <Button variant="destructive">
              {action === "read" ? "Close" : "Cancel"}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
