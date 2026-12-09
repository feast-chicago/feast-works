"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Business } from "@/types/business";
import { Maximize2, Pencil, Plus, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AddressPicker from "./AddressPicker";
import HoursField, { validateWeek } from "./HoursField";
import SettingsWarningIcon from "./SettingsWarningIcon";

export default function GeneralSettings({ business }: { business: Business }) {
  const [name, setName] = useState(business.name);
  const [tagline, setTagline] = useState(business.tagline ?? "");
  const [description, setDescription] = useState(business.description ?? "");

  const [locationIndexStr, setLocationIndexStr] = useState("0");
  const locationIndex = parseInt(locationIndexStr);

  const location = business.locations[locationIndex ?? 0];

  const [address, setAddress] = useState(location.address ?? undefined);
  const [addressInput, setAddressInput] = useState(
    location.address?.formatted_address ?? "",
  );
  const [isMobile, setIsMobile] = useState(location.is_mobile);
  const [hours, setHours] = useState(location.hours);
  const [phone, setPhone] = useState(formatPhoneNumberAsString(location.phone));
  const [email, setEmail] = useState(location.email);

  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  function formatPhoneNumberAsString(value: string | number): string {
    // Strip everything that isn't a digit
    const digits = String(value).replace(/\D/g, "");

    // Format as +1 (XXX) XXX-XXXX
    if (digits.length === 0) return "";
    if (digits.length <= 1) return `+${digits}`;
    if (digits.length <= 4) return `+${digits[0]} (${digits.slice(1)}`;
    if (digits.length <= 7)
      return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4)}`;
    if (digits.length <= 11)
      return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 11)}`;

    // Cap at 11 digits (+1 and 10-digit number)
    return `+${digits[0]} (${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7, 11)}`;
  }

  function formatNumberAsDigits(value: string | number): number {
    const digits = String(value).replace(/\D/g, "");
    return parseInt(digits);
  }

  async function handleSubmit() {
    const hoursError = validateWeek(hours);
    if (hoursError) {
      toast.error(hoursError, { position: "bottom-right" });
      return;
    }

    const { id, category } = business;
    const locations = business.locations.map((lctn, i) =>
      i !== locationIndex
        ? lctn
        : {
            ...lctn,
            hours,
            is_mobile: isMobile,
            address: isMobile ? null : (address ?? null),
            phone: formatNumberAsDigits(phone), // returns NaN for an empty field, so validate first
            email,
          },
    );
    const updated_at = new Date();
    const data: Partial<Business> = {
      id,
      name,
      tagline,
      description,
      locations,
      updated_at,
    };

    await setIsLoading(true);
    await fetch("/api/businesses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([data]),
    })
      .then((res) => {
        if (!res.ok) {
          toast.error(
            `An error occurred while updating your ${category.toLowerCase()}. Please try again`,
            { position: "bottom-right" },
          );
        } else {
          toast.success(
            `Your ${category.toLowerCase()} has successfully updated.`,
            { position: "bottom-right" },
          );
          setIsEditing(false);
        }
      })
      .catch(() => {
        toast.error(
          `There was an issue updating your ${category.toLowerCase()}. Please try again.`,
          { position: "bottom-right" },
        );
      })
      .finally(() => setIsLoading(false));
  }

  useEffect(() => {
    const setLocation = () => {
      setAddress(location.address ?? undefined);
      setAddressInput(location.address?.formatted_address ?? "");
      setIsMobile(location.is_mobile);
      setHours(location.hours);
      setPhone(formatPhoneNumberAsString(location.phone));
      setEmail(location.email);
    };
    setLocation();
  }, [location.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Card className="size-full flex flex-col">
      <CardHeader>
        <CardTitle className="font-secondary text-3xl">General</CardTitle>
        <CardAction className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                variant="destructive"
                size="icon-sm"
                className="bg-destructive text-destructive-foreground rounded-full"
                onClick={() => setIsEditing(false)}
                disabled={isLoading}
              >
                <X />
                <span className="sr-only">Cancel</span>
              </Button>
              <Button
                variant="secondary"
                size="icon-sm"
                className="rounded-full"
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? <Spinner /> : <Save />}
                <span className="sr-only">Save</span>
              </Button>
            </>
          ) : (
            <Button
              size="icon-sm"
              className="rounded-full"
              onClick={() => setIsEditing(true)}
              disabled={isLoading}
            >
              <Pencil />
              <span className="sr-only">Edit</span>
            </Button>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 overflow-y-auto">
        <FieldSet>
          <FieldGroup>
            {/* Business name */}
            <Field>
              <FieldLabel htmlFor="business-name">
                Business Name <SettingsWarningIcon />
              </FieldLabel>
              <Input
                id="business-name"
                autoComplete="off"
                placeholder="Example Restaurant"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing || isLoading}
                className="disabled:bg-muted"
              />
            </Field>

            {/* Tagline */}
            <Field>
              <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
              <Input
                id="tagline"
                autoComplete="off"
                placeholder="Lorem ipsum dolor sit amet..."
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                disabled={!isEditing || isLoading}
                className="disabled:bg-muted"
              />
              <FieldDescription className="text-xs">
                A short and sweet tagline.
              </FieldDescription>
            </Field>

            {/* Description */}
            <Field>
              <FieldLabel htmlFor="description">
                Description <SettingsWarningIcon />
              </FieldLabel>
              <Textarea
                id="description"
                autoComplete="off"
                placeholder="Lorem ipsum dolor sit amet..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!isEditing || isLoading}
                className="disabled:bg-muted"
              />
              <FieldDescription className="text-xs">
                A more detailed description for your business.
              </FieldDescription>
            </Field>
          </FieldGroup>

          <Separator decorative />

          <FieldGroup>
            <span className="flex justify-between items-center">
              <h3 className="font-secondary text-xl">Location</h3>
              <div className="flex gap-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon-xs"
                      className="rounded-full"
                      disabled={isLoading}
                    >
                      <Plus />
                      <span className="sr-only">Add location</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Add location</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="icon-xs"
                      className="rounded-full"
                      disabled={isLoading}
                    >
                      <Maximize2 />
                      <span className="sr-only">See all locations</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>See all locations</TooltipContent>
                </Tooltip>
              </div>
            </span>

            {/* Location Select */}
            <Field orientation="horizontal" className="w-fit">
              <FieldLabel htmlFor="location-select">
                Selected location:
              </FieldLabel>
              <Select
                value={locationIndexStr}
                onValueChange={setLocationIndexStr}
              >
                <SelectTrigger id="location-select">
                  <SelectValue placeholder="Select a location" />
                </SelectTrigger>
                <SelectContent>
                  {business.locations.map((location, i) => (
                    <SelectItem key={location.id} value={String(i)}>
                      {location.name || "Location 1"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            {/* Address(es) */}
            <Field>
              <FieldLabel htmlFor="address">Address</FieldLabel>
              <AddressPicker
                input={addressInput}
                setInputAction={setAddressInput}
                setObjectAction={setAddress}
                disabled={!isEditing || isLoading || isMobile}
              />
            </Field>

            {/* Mobile Business Checkbox */}
            <Field orientation="horizontal">
              <Checkbox
                id="is-mobile-business"
                name="is-mobile-business"
                checked={isMobile}
                onCheckedChange={(checked) => {
                  setIsMobile(checked === true);
                  if (checked) {
                    setAddress(undefined);
                    setAddressInput("");
                  }
                }}
                disabled={!isEditing || isLoading}
              />
              <FieldContent>
                <FieldLabel htmlFor="is-mobile-business">
                  Mobile business
                </FieldLabel>
                <FieldDescription className="text-xs">
                  This business that has no permanent physical address.
                </FieldDescription>
              </FieldContent>
            </Field>

            {/* Phone & Email */}
            <span className="grid max-w-sm grid-cols-2 gap-5">
              <Field>
                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                <Input
                  id="phone"
                  type="tel"
                  autoComplete="off"
                  placeholder="+1 (773) 555-0100"
                  value={phone}
                  onChange={(e) =>
                    setPhone(formatPhoneNumberAsString(e.target.value))
                  }
                  disabled={!isEditing || isLoading}
                  className="disabled:bg-muted"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  autoComplete="off"
                  type="email"
                  placeholder="info@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing || isLoading}
                  className="disabled:bg-muted"
                />
              </Field>
            </span>

            {/* Hours */}
            <Field>
              <FieldLabel htmlFor="hours">Hours</FieldLabel>
              <HoursField
                value={hours}
                onChangeAction={setHours}
                disabled={!isEditing || isLoading}
              />
            </Field>

            {/* <Field>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input id="username" autoComplete="off" aria-invalid />
              <FieldError></FieldError>
            </Field> */}
          </FieldGroup>
        </FieldSet>
      </CardContent>
    </Card>
  );
}
