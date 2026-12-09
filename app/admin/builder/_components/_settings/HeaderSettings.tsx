import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Business } from "@/types/business";
import { Header, HeadingLevelSchema } from "@/types/layout";
import { useState } from "react";
import AlignmentField from "../_fields/AlignmentField";
import TextColorField from "../_fields/TextColorField";
import FormatField from "../_fields/TextFormatField";
import SettingsAccordion from "./_shared/SettingsAccordion";

type HeadingLevels = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
type HeadingLevel = HeadingLevels[number];

export default function HeaderSettings({
  value,
  business,
  onChange,
}: {
  value: Header;
  business: Business;
  onChange: (header: Header) => void;
}) {
  const [level, setLevel] = useState<HeadingLevel>(value.level ?? "h2");
  const [alignment, setAlignment] = useState<Header["alignment"]>(
    value.alignment ?? "left",
  );
  const [textFormat, setTextFormat] = useState<Header["textFormat"]>(
    value.textFormat ?? [],
  );
  const [color, setColor] = useState<Header["color"]>(value.color ?? "");

  function patch(partial: Partial<Header>) {
    onChange({ ...value, ...partial });
  }

  return (
    <SettingsAccordion label="Header" value="header">
      {/* Heading */}
      <Field className="w-full flex flex-row gap-5 justify-between items-center">
        <FieldLabel>Size</FieldLabel>
        <Select
          value={level}
          onValueChange={(level: Header["level"]) => {
            setLevel(level);
            patch({ level });
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {HeadingLevelSchema.options.map((level) => (
                <SelectItem key={level} value={level}>
                  {level.toUpperCase()}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>

      <AlignmentField
        alignment={alignment}
        setAlignment={setAlignment}
        patch={patch}
        isText
      />

      <FormatField
        textFormat={textFormat}
        setTextFormat={setTextFormat}
        patch={patch}
      />

      <TextColorField
        business={business}
        color={color}
        setColor={setColor}
        patch={patch}
      />
    </SettingsAccordion>
  );
}
