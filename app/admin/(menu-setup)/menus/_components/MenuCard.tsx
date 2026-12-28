"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu } from "@/types/menu";
import {
  Copy,
  EllipsisVertical,
  GripVertical,
  Pencil,
  Settings,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import MenuSettingsDrawer from "./MenuSettingsDrawer";
import { deleteMenu } from "@/actions/menu";
import { useBusiness } from "@/hooks/use-business";

export default function MenuCard({ menu }: { menu: Menu }) {
  const { business } = useBusiness();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { id, name, description, sections } = menu;
  const itemCount = sections
    .map((section) => section.items.length)
    .reduce((acc, curr) => acc + curr, 0);

  const handleOpenDrawer = () => {
    setIsMenuOpen(false);
    // Next frame lets the dropdown finish closing before the drawer mounts
    requestAnimationFrame(() => setIsDrawerOpen(true));
  };

  if (!business) return;
  return (
    <div className="w-full h-20 flex border rounded-lg bg-card overflow-hidden">
      <span className="h-20 flex justify-center items-center p-1 bg-muted text-muted-foreground border-r">
        <GripVertical />
      </span>
      <div className="w-full flex items-center p-5">
        <span className="flex flex-col">
          <p className="line-clamp-1">
            <span className="font-bold">{name}</span> |{" "}
            {itemCount === 0
              ? "No items yet"
              : `${itemCount} ${itemCount === 1 ? "item" : "items"}${sections.length > 1 ? ` | ${sections.length} ${sections.length === 1 ? "section" : "sections"}` : ""}`}
          </p>
          <p className="text-xs text-muted-foreground italic line-clamp-1">
            {description}
          </p>
        </span>

        <span className="min-w-21 flex gap-1 ml-auto">
          <Button size="icon" asChild>
            <Link href={`/admin/menus/${id}`}>
              <Pencil />
            </Link>
          </Button>

          <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost">
                <EllipsisVertical />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-40" align="start">
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenDrawer();
                  }}
                >
                  <Settings />
                  Menu settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Copy /> Duplicate menu
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => deleteMenu(business.id, menu.id)}
                >
                  <Trash />
                  Delete menu
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <MenuSettingsDrawer
            menu={menu}
            isDrawerOpenAction={isDrawerOpen}
            setIsDrawerOpenAction={setIsDrawerOpen}
          />
        </span>
      </div>
    </div>
  );
}
