"use client";

import { updateLayout } from "@/actions/layout";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Business } from "@/types/business";
import {
  createComponent,
  PAGE_KEYS,
  PageComponent,
  PageKey,
  SiteLayout,
} from "@/types/layout";
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Save } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Block } from "./Blocks";
import Canvas from "./Canvas";
import Palette from "./Palette";
import PropsPanel from "./PropsPanel";

export default function Builder({
  initialLayout,
  business,
}: {
  initialLayout: SiteLayout;
  business: Business;
}) {
  const [layout, setLayout] = useState<SiteLayout>(initialLayout);
  const [activePage, setActivePage] = useState<PageKey>("home");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Track what's being dragged so DragOverlay knows what to render
  const [dragging, setDragging] = useState<PageComponent | null>(null);

  const pageLayout = layout[activePage];
  const selected = pageLayout.find((c) => c.id === selectedId) ?? null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function updatePage(
    page: PageKey,
    updater: (prev: PageComponent[]) => PageComponent[],
  ) {
    setLayout((prev) => ({ ...prev, [page]: updater(prev[page]) }));
  }

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current;
    if (data?.source === "palette") {
      setDragging(createComponent(data.type as PageComponent["type"]));
    } else {
      setDragging(pageLayout.find((c) => c.id === event.active.id) ?? null);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setDragging(null);
    const { active, over } = event;
    const activeData = active.data.current;

    // Canvas drop from palette
    if (activeData?.source === "palette") {
      // Only insert if dropped in the canvas drop zone.
      if (!over) return;

      const newComponent = createComponent(
        activeData.type as PageComponent["type"],
      );

      updatePage(activePage, (prev) => {
        // If dropped on an existing component, insert before it.
        const overIndex = prev.findIndex((c) => c.id === over.id);
        if (overIndex !== -1) {
          const next = [...prev];
          next.splice(overIndex, 0, newComponent);
          return next;
        }
        // Otherwise, append to the end.
        return [...prev, newComponent];
      });

      setSelectedId(newComponent.id);
      return;
    }

    // Canvas reorder
    if (!over || active.id === over.id) return;
    updatePage(activePage, (prev) => {
      const oldIndex = prev.findIndex((c) => c.id === active.id);
      const newIndex = prev.findIndex((c) => c.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  function handleAdd(type: PageComponent["type"]) {
    const newComponent = createComponent(type);
    updatePage(activePage, (prev) => [...prev, newComponent]);
    setSelectedId(newComponent.id);
  }

  function handlePropsChange(id: string, newProps: PageComponent["props"]) {
    updatePage(activePage, (prev) =>
      prev.map((component) =>
        component.id === id
          ? ({ ...component, props: newProps } as PageComponent)
          : component,
      ),
    );
  }

  function handleToggleVisible(id: string) {
    updatePage(activePage, (prev) =>
      prev.map((c) => (c.id === id ? { ...c, visible: !c.isVisible } : c)),
    );
  }

  function handleRemove(id: string) {
    updatePage(activePage, (prev) => prev.filter((c) => c.id !== id));
    if (selectedId === id) setSelectedId(null);
  }

  function handleSave() {
    startTransition(async () => {
      const error = await updateLayout(business.id, layout);
      if (error) toast.error(`Failed to save layout: ${error}`);
      else toast.success("Layout saved.");
    });
  }

  // Renders a ghost preview while dragging
  function renderDragOverlay() {
    if (!dragging) return null;

    return (
      <div className="opacity-80 shadow-xl rounded-xl overflow-hidden border border-primary ring-2 ring-primary ring-offset-2 bg-background pointer-events-none">
        <Block
          component={dragging}
          theme={business.theme}
          fallback={
            <div className="px-8 py-10 flex items-center justify-center">
              <p className="text-sm text-muted-foreground capitalize">
                {dragging.type}
              </p>
            </div>
          }
        />
      </div>
    );
  }

  return (
    // DndContext now wraps everything — palette + canvas
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-[calc(100vh-80px)] flex gap-6">
        {/* Left sidebar */}
        <aside
          className={`${selected ? "w-64" : "w-44"} h-full transition-all duration-150 overflow-y-hidden shrink-0 flex flex-col gap-4`}
        >
          <h1 className="font-secondary text-4xl">Builder</h1>
          {selected ? (
            <PropsPanel
              business={business}
              component={selected}
              onChange={(newProps) => handlePropsChange(selected.id, newProps)}
              onClose={() => setSelectedId(null)}
            />
          ) : (
            <Palette onAddAction={handleAdd} />
          )}
        </aside>

        {/* Canvas area */}
        <div className="h-full flex flex-col flex-1 min-w-0">
          <Tabs
            value={activePage}
            onValueChange={(v) => {
              setActivePage(v as PageKey);
              setSelectedId(null);
            }}
            className="h-full"
          >
            <div className="flex items-center justify-between">
              <TabsList>
                {PAGE_KEYS.map((page) => (
                  <TabsTrigger key={page} value={page} className="capitalize">
                    {page}
                  </TabsTrigger>
                ))}
              </TabsList>

              <Button
                variant="secondary"
                onClick={handleSave}
                disabled={isPending}
                size="sm"
              >
                {isPending ? <Spinner /> : <Save className="size-4" />}
                {isPending ? "Saving..." : "Save"}
              </Button>
            </div>

            {PAGE_KEYS.map((page) => (
              <TabsContent
                key={page}
                value={page}
                className="h-full flex mt-4 overflow-y-scroll"
              >
                <Canvas
                  business={business}
                  layout={layout[page]}
                  selectedId={selectedId}
                  onSelectAction={setSelectedId}
                  onToggleVisibleAction={handleToggleVisible}
                  onRemoveAction={handleRemove}
                  onPropsChangeAction={handlePropsChange}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>

      {/* Floating preview shown while dragging */}
      <DragOverlay dropAnimation={{ duration: 150, easing: "ease" }}>
        {renderDragOverlay()}
      </DragOverlay>
    </DndContext>
  );
}
