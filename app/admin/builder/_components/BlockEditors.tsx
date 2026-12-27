"use client";

import { FieldGroup } from "@/components/ui/field";
import { Business } from "@/types/business";
import {
  BaseProps,
  Button,
  Divider,
  Header,
  Image,
  Social,
  Text,
} from "@/types/layout";
import { ReactNode } from "react";
import BackgroundColorSettings from "./_settings/_shared/BackgroundColorSettings";
import BorderSettings from "./_settings/_shared/BorderSettings";
import SpacingSettings from "./_settings/_shared/SpacingSettings";
import ButtonSettings from "./_settings/ButtonSettings";
import DividerSettings from "./_settings/DividerSettings";
import HeaderSettings from "./_settings/HeaderSettings";
import ImageSettings from "./_settings/ImageSettings";
import SocialSettings from "./_settings/SocialSettings";
import TextSettings from "./_settings/TextSettings";

type BaseEditorProps<T extends BaseProps> = {
  children: ReactNode;
  business: Business;
  props: T;
  onChangeAction: (props: T) => void;
};

export function BaseEditor<T extends BaseProps>({
  children,
  business,
  props,
  onChangeAction,
}: BaseEditorProps<T>) {
  function update(patch: Partial<BaseProps>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <FieldGroup className="h-full overflow-y-scroll">
      {children}
      <BackgroundColorSettings
        value={props.backgroundColor}
        business={business}
        onChangeAction={(c) => update({ backgroundColor: c })}
      />
      <BorderSettings
        value={props.border}
        business={business}
        onChangeAction={(b) => update({ border: b })}
      />
      <SpacingSettings
        label="Padding"
        description="inside"
        accordionValue="padding"
        value={props.padding}
        onChangeAction={(p) => update({ padding: p })}
      />
      <SpacingSettings
        label="Margin"
        description="outside"
        accordionValue="margin"
        value={props.margin}
        onChangeAction={(m) => update({ margin: m })}
      />
    </FieldGroup>
  );
}

export function ButtonEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Button;
  onChangeAction: (props: Button) => void;
}) {
  function update(patch: Partial<Button>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <ButtonSettings
        value={props}
        // business={business}
        onChange={(h) => update(h)}
      />
    </BaseEditor>
  );
}

export function DividerEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Divider;
  onChangeAction: (props: Divider) => void;
}) {
  function update(patch: Partial<Divider>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <DividerSettings
        value={props}
        business={business}
        onChangeAction={(h) => update(h)}
      />
    </BaseEditor>
  );
}

export function HeaderEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Header;
  onChangeAction: (props: Header) => void;
}) {
  function update(patch: Partial<Header>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <HeaderSettings
        value={props}
        business={business}
        onChange={(h) => update(h)}
      />
    </BaseEditor>
  );
}

export function ImageEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Image;
  onChangeAction: (props: Image) => void;
}) {
  function update(patch: Partial<Image>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <ImageSettings
        businessId={business.id}
        value={props}
        onChange={(i) => update(i)}
      />
    </BaseEditor>
  );
}

export function SocialEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Social;
  onChangeAction: (props: Social) => void;
}) {
  function update(patch: Partial<Social>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <SocialSettings value={props} onChange={(h) => update(h)} />
    </BaseEditor>
  );
}

export function TextEditor({
  business,
  props,
  onChangeAction,
}: {
  business: Business;
  props: Text;
  onChangeAction: (props: Text) => void;
}) {
  function update(patch: Partial<Text>) {
    onChangeAction({ ...props, ...patch });
  }

  return (
    <BaseEditor
      business={business}
      props={props}
      onChangeAction={onChangeAction}
    >
      <TextSettings
        value={props}
        business={business}
        onChange={(t) =>
          update({
            alignment: t.alignment,
            textFormat: t.textFormat,
            color: t.color,
          })
        }
      />
    </BaseEditor>
  );
}
