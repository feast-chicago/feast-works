"use client";

import { useIsMobile } from "@/hooks/use-mobile";
import { createContext, useContext, useMemo, useState } from "react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./ui/drawer";

type TriggerProps = Omit<React.ComponentProps<typeof Button>, "asChild">;

const DialogControl = createContext<{ close: () => void } | null>(null);

export function useResponsiveDialog() {
  const control = useContext(DialogControl);
  if (!control)
    throw new Error(
      "useResponsiveDialog must be used inside a ResponsiveDialog.",
    );
  return control;
}

export default function ResponsiveDialog({
  title,
  description,
  openTrigger,
  children,
  footer,
  closeTrigger,
}: {
  title: string;
  description?: string;
  openTrigger: TriggerProps;
  children: React.ReactNode;
  footer?: React.ReactNode;
  closeTrigger?: TriggerProps;
}) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const control = useMemo(() => ({ close: () => setOpen(false) }), []);

  if (isMobile)
    return (
      <DialogControl.Provider value={control}>
        <Drawer open={open} onOpenChange={setOpen}>
          <DrawerTrigger asChild>
            <Button {...openTrigger} />
          </DrawerTrigger>
          <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[50vh] data-[vaul-drawer-direction=top]:max-h-[50vh]">
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              {description && (
                <DrawerDescription>{description}</DrawerDescription>
              )}
            </DrawerHeader>
            <div className="no-scrollbar overflow-y-auto px-4">{children}</div>
            {(footer || closeTrigger) && (
              <DrawerFooter>
                {footer}
                {closeTrigger && (
                  <DrawerClose asChild>
                    <Button {...closeTrigger} />
                  </DrawerClose>
                )}
              </DrawerFooter>
            )}
          </DrawerContent>
        </Drawer>
      </DialogControl.Provider>
    );

  return (
    <DialogControl.Provider value={control}>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button {...openTrigger} />
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
          <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-scroll px-4">
            {children}
          </div>
          {(footer || closeTrigger) && (
            <DialogFooter>
              {footer}
              {closeTrigger && (
                <DialogClose asChild>
                  <Button {...closeTrigger} />
                </DialogClose>
              )}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </DialogControl.Provider>
  );
}
