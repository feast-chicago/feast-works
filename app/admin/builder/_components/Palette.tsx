"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { PageComponent } from "@/types/layout";
import { useDraggable } from "@dnd-kit/core";
import {
  HeartPlus,
  ImageIcon,
  SquareDashedMousePointer,
  TextAlignStart,
  Type,
  UnfoldVertical,
} from "lucide-react";
import { ReactNode } from "react";

const AVAILABLE_COMPONENTS: {
  type: PageComponent["type"];
  label: string;
  description: string;
  icon: ReactNode;
}[] = [
  {
    type: "header",
    label: "Header",
    description: "Add a header",
    icon: <Type className="size-7" />,
  },
  {
    type: "text",
    label: "Text",
    description: "Add a text section",
    icon: <TextAlignStart className="size-7" />,
  },
  {
    type: "image",
    label: "Image",
    description: "Add an image",
    icon: <ImageIcon className="size-7" />,
  },
  {
    type: "button",
    label: "Button",
    description: "Add a button",
    icon: <SquareDashedMousePointer className="size-7" />,
  },
  {
    type: "social",
    label: "Social",
    description: "Add social media links",
    icon: <HeartPlus className="size-7" />,
  },
  // {
  //   type: "map",
  //   label: "Map",
  //   description: "Add your location on a map",
  //   icon: <MapPin className="size-7" />,
  // },
  {
    type: "divider",
    label: "Divider",
    description: "Add a visual break between sections",
    icon: <UnfoldVertical className="size-7" />,
  },
  // {
  //   type: "hours",
  //   label: "Hours",
  //   description: "Operating hours and contact info",
  //   icon: <Clock className="size-7" />,
  // },
  // {
  //   type: "reviews",
  //   label: "Review",
  //   description: "Customer reviews",
  //   icon: <MessageSquareHeart className="size-7" />,
  // },
];

export default function Palette({
  onAddAction,
}: {
  onAddAction: (type: PageComponent["type"]) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
        Add a section
      </p>
      {/* Fix issue 2 — 2-column grid */}
      <div className="grid grid-cols-2 gap-3">
        {AVAILABLE_COMPONENTS.map(({ type, label, description, icon }) => (
          <PaletteItem
            key={type}
            type={type}
            label={label}
            description={description}
            icon={icon}
            onAdd={onAddAction}
          />
        ))}
      </div>
    </div>
  );
}

function PaletteItem({
  type,
  label,
  description,
  icon,
  onAdd,
}: {
  type: PageComponent["type"];
  label: string;
  description: string;
  icon: ReactNode;
  onAdd: (type: PageComponent["type"]) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: {
      source: "palette",
      type,
    },
  });

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          ref={setNodeRef}
          {...listeners}
          {...attributes}
          onClick={() => onAdd(type)}
          className={`
            flex flex-col items-center gap-2 p-3 rounded-lg border
            border-[#fea173] bg-[#ffe5d5] text-[#440806] hover:bg-[#fff4ed]
            transition-colors text-center touch-none
            ${isDragging ? "opacity-40" : ""}
          `}
        >
          <span className="text-primary">{icon}</span>
          <span className="text-xs font-medium leading-tight">{label}</span>
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p>{description}</p>
      </TooltipContent>
    </Tooltip>
  );
}
