"use client";

import { updateMenu } from "@/actions/menu";
import InfoTooltip from "@/components/InfoTooltip";
import Required from "@/components/Required";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useBusiness } from "@/hooks/use-business";
import { useIsMobile } from "@/hooks/use-mobile";
import { Business } from "@/types/business";
import { Menu } from "@/types/menu";
import { WeeklyHours } from "@/types/shared";
import { Dispatch, SetStateAction, useState, useTransition } from "react";
import { toast } from "sonner";
import HoursField from "../../../settings/_components/HoursField";
import LocationPicker from "./LocationPicker";

export default function MenuSettingsDrawer({
  menu,
  isDrawerOpenAction,
  setIsDrawerOpenAction,
}: {
  menu: Menu;
  isDrawerOpenAction: boolean;
  setIsDrawerOpenAction: Dispatch<SetStateAction<boolean>>;
}) {
  const { business } = useBusiness();
  const isMobile = useIsMobile();
  const [name, setName] = useState(menu.name ?? "");
  const [description, setDescription] = useState(menu.description ?? "");
  const [isMenuActive, setIsMenuActive] = useState(menu.is_active);
  const [isOnlineOrderingEnabled, setIsOnlineOrderingEnabled] = useState(
    menu.is_online_ordering_enabled,
  );
  const [hasSelectLocations, setHasSelectLocations] = useState(
    menu.locations.length > 0,
  );
  const [hourType, setHourType] = useState<"business" | "custom">(
    menu.schedule ? "custom" : "business",
  );
  const [hours, setHours] = useState<WeeklyHours>(null);
  const [locationIds, setLocationIds] = useState<
    Business["locations"][number]["id"][]
  >([]);

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    if (!name.trim()) return setError("Enter a menu name.");
    setError(null);

    startTransition(async () => {
      const updatedMenu: Menu = {
        ...menu,
        name,
        description,
        is_active: isMenuActive,
        is_online_ordering_enabled: isOnlineOrderingEnabled,
        schedule: hours,
        locations: locationIds,
      };
      const businessId = business?.id ?? "";
      const result = await updateMenu(businessId, updatedMenu);
      if (result.error) return setError(result.error);
      toast.success("Menu successfully updated!");
      setIsDrawerOpenAction(false);
    });
  }

  if (!business) return;
  return (
    <Drawer
      open={isDrawerOpenAction}
      onOpenChange={setIsDrawerOpenAction}
      direction={isMobile ? "bottom" : "right"}
    >
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[50vh] flex flex-col gap-5 p-5">
        <DrawerHeader className="-p-5">
          <DrawerTitle className="text-xl font-bold">
            Edit menu settings
          </DrawerTitle>
        </DrawerHeader>
        {/*<span className="flex flex-col gap-5 no-scrollbar overflow-y-auto px-5 py-0">*/}
        {/* Name */}
        <Field>
          <FieldLabel htmlFor="menu-name" className="text-base font-bold">
            Menu name
            <Required />
          </FieldLabel>
          <Input
            id="menu-name"
            autoComplete="off"
            placeholder="e.g., Lunch"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isPending}
            className="disabled:bg-muted"
          />
        </Field>

        {/* Description */}
        <Field>
          <FieldLabel
            htmlFor="menu-description"
            className="text-base font-bold"
          >
            Menu description
          </FieldLabel>
          <Textarea
            id="menu-description"
            autoComplete="off"
            placeholder="e.g., Served daily between 11am - 3pm."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isPending}
            className="disabled:bg-muted"
          />
        </Field>

        {/* Visibility */}
        <FieldGroup>
          <FieldLabel className="text-base font-bold">Visibility</FieldLabel>
          <Field orientation="horizontal">
            <Checkbox
              id="is-menu-active"
              name="is-menu-active"
              checked={isMenuActive}
              onCheckedChange={(checked) => {
                const isChecked = checked === true;
                setIsMenuActive(isChecked);
              }}
            />
            <Label htmlFor="is-menu-active">
              Menu is active{" "}
              <InfoTooltip text="If checked, this menu will be available on your website." />
            </Label>
          </Field>

          <Field orientation="horizontal">
            <Checkbox
              id="is-online-ordering-enabled"
              name="is-online-ordering-enabled"
              checked={isOnlineOrderingEnabled}
              onCheckedChange={(checked) => {
                const isChecked = checked === true;
                setIsOnlineOrderingEnabled(isChecked);
              }}
            />
            <Label htmlFor="is-online-ordering-enabled">
              Can be ordered online{" "}
              <InfoTooltip text="If checked, the items of this menu can be ordered online." />
            </Label>
          </Field>
        </FieldGroup>

        {/* Select locations */}
        <FieldGroup>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel
                htmlFor="enable-select-locations"
                className="text-base font-bold"
              >
                Select locations
              </FieldLabel>
              <FieldDescription className="text-xs">
                {business.locations.length <= 1
                  ? "This setting requires 2 or more locations."
                  : hasSelectLocations
                    ? "This menu will only be available at select locations."
                    : "All locations will receive access to this menu."}
              </FieldDescription>
            </FieldContent>
            <Switch
              id="enable-select-locations"
              checked={hasSelectLocations}
              onCheckedChange={setHasSelectLocations}
            />
          </Field>
          {hasSelectLocations && business.locations.length > 1 && (
            <LocationPicker
              locations={business.locations}
              value={locationIds}
              onChange={setLocationIds}
            />
          )}
        </FieldGroup>

        {/* Menu availability */}
        <FieldGroup>
          <FieldLabel className="text-base font-bold">
            Menu availability
          </FieldLabel>

          <RadioGroup
            value={hourType}
            onValueChange={(value) =>
              setHourType(value as "business" | "custom")
            }
          >
            <Field orientation="horizontal">
              <RadioGroupItem value="business" id="business-hours" />
              <FieldContent>
                <FieldLabel htmlFor="business-hours">Business hours</FieldLabel>
                <FieldDescription className="text-xs">
                  Available during your pickup and delivery hours.
                </FieldDescription>
              </FieldContent>
            </Field>
            <Field orientation="horizontal">
              <RadioGroupItem value="custom" id="custom-hours" />
              <FieldContent>
                <FieldLabel htmlFor="custom-hours">Custom hours</FieldLabel>
                <FieldDescription className="text-xs">
                  Set a custom schedule for this menu.
                </FieldDescription>
              </FieldContent>
            </Field>
          </RadioGroup>
          {hourType === "custom" && (
            <Field>
              <HoursField value={hours} onChangeAction={setHours} />
            </Field>
          )}
        </FieldGroup>

        <DrawerFooter className="-p-5">
          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            variant="secondary"
            disabled={isPending}
            onClick={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
            {isPending && <Spinner />} {isPending ? "Updating" : "Update"}
            {isPending && "..."}
          </Button>
          <DrawerClose asChild>
            <Button variant="destructive">Cancel</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
