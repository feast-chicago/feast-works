import { Business } from "@/types/business";
import { PageComponent } from "@/types/layout";
import { X } from "lucide-react";
import {
  ButtonEditor,
  DividerEditor,
  HeaderEditor,
  ImageEditor,
  SocialEditor,
  TextEditor,
} from "./BlockEditors";

type EditorProps = {
  business: Business;
  component: PageComponent;
  onChange: (newProps: PageComponent["props"]) => void;
};

function Editor({ business, component, onChange }: EditorProps) {
  switch (component.type) {
    case "button":
      return (
        <ButtonEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    case "divider":
      return (
        <DividerEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    case "header":
      return (
        <HeaderEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    case "image":
      return (
        <ImageEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    case "social":
      return (
        <SocialEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    case "text":
      return (
        <TextEditor
          business={business}
          props={component.props}
          onChangeAction={onChange}
        />
      );
    default:
      return (
        <p className="text-sm text-muted-foreground">
          No settings for this section yet.
        </p>
      );
  }
}

interface PropsPanelProps {
  business: Business;
  component: PageComponent;
  onChange: EditorProps["onChange"];
  onClose: () => void;
}

export default function PropsPanel({
  business,
  component,
  onChange,
  onClose,
}: PropsPanelProps) {
  return (
    <div className="h-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest">
          {component.type.replace(/_/g, " ")} Settings
        </p>
        <button
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
      <Editor business={business} component={component} onChange={onChange} />
    </div>
  );
}
