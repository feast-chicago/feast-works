import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { Business } from "@/types/business";

export default function LocationPicker({
  locations,
  value,
  onChange,
  disabled,
}: {
  locations: Business["locations"];
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}) {
  const anchor = useComboboxAnchor();
  const names = new Map(
    locations.map((l, i) => [l.id, l.name || `Location ${i + 1}`]),
  );

  return (
    <Combobox
      multiple
      autoHighlight
      disabled={disabled}
      items={locations.map((l) => l.id)}
      value={value}
      onValueChange={onChange}
      itemToStringLabel={(id) => names.get(id) ?? String(id)}
    >
      <ComboboxChips ref={anchor} className="w-full max-w-xs">
        <ComboboxValue>
          {(ids: string[]) => (
            <>
              {ids.map((id) => (
                <ComboboxChip key={id}>{names.get(id)}</ComboboxChip>
              ))}
              <ComboboxChipsInput />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No locations found.</ComboboxEmpty>
        <ComboboxList>
          {(id: string) => (
            <ComboboxItem key={id} value={id}>
              {names.get(id)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
