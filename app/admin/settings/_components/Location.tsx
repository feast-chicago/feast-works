import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useIsMobile } from "@/hooks/use-mobile";
import { formatNumberAsDigits, formatPhoneNumberAsString } from "@/lib/utils";
import { Address, Business, Location } from "@/types/business";
import { WeeklyHours } from "@/types/shared";
import { Plus } from "lucide-react";
import { Dispatch, SetStateAction, useState } from "react";
import { toast } from "sonner";
import AddressPicker from "./AddressPicker";
import HoursField, { validateWeek } from "./HoursField";

export default function LocationForm({
  business,
  disabled,
}: {
  business: Business;
  disabled: boolean;
}) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const [name, setName] = useState("");
  const [address, setAddress] = useState<Address>();
  const [addressInput, setAddressInput] = useState("");
  const [isBusinessMobile, setIsBusinessMobile] = useState(false);
  const [hours, setHours] = useState<WeeklyHours>(null);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const isDisabled =
    name === "" ||
    (!address && !isBusinessMobile) ||
    !hours ||
    phone === "" ||
    email === "";

  function clearFields() {
    setName("");
    setAddress(undefined);
    setAddressInput("");
    setIsBusinessMobile(false);
    setHours(null);
    setPhone("");
    setEmail("");
  }

  const formProps = {
    name,
    setName,
    setAddress,
    addressInput,
    setAddressInput,
    isBusinessMobile,
    setIsBusinessMobile,
    hours,
    setHours,
    phone,
    setPhone,
    email,
    setEmail,
    isLoading,
  };

  async function handleSubmit() {
    const hoursError = validateWeek(hours);
    if (hoursError) {
      toast.error(hoursError, { position: "bottom-right" });
      return;
    }

    const { id, category } = business;
    const newLocation: Location = {
      id: crypto.randomUUID(),
      name,
      address: address || null,
      is_mobile: isBusinessMobile,
      phone: formatNumberAsDigits(phone),
      email,
      hours,
    };
    const locations = [...business.locations, newLocation];
    const updated_at = new Date();
    const data: Partial<Business> = {
      id,
      locations,
      updated_at,
    };

    setIsLoading(true);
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
          setOpen(false);
          clearFields();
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

  if (isMobile)
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button size="icon-xs" className="rounded-full" disabled={isLoading}>
            <Plus />
            <span className="sr-only">Add location</span>
          </Button>
        </DrawerTrigger>
        <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[50vh] data-[vaul-drawer-direction=top]:max-h-[50vh]">
          <DrawerHeader>
            <DrawerTitle>Add location</DrawerTitle>
            <DrawerDescription>
              Fill out the information below for your new location.
            </DrawerDescription>
          </DrawerHeader>
          <div className="no-scrollbar overflow-y-auto px-4">
            <Form {...formProps} />
          </div>
          <DrawerFooter>
            <Button
              variant="secondary"
              onClick={handleSubmit}
              disabled={isLoading || isDisabled}
            >
              {isLoading && <Spinner />}
              {isLoading ? "Adding" : "Add"} {name || "location"}
              {isLoading && "..."}
            </Button>
            <DrawerClose asChild>
              <Button variant="outline">Cancel</Button>
            </DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="icon-xs"
          className="rounded-full"
          disabled={isLoading || disabled}
        >
          <Plus />
          <span className="sr-only">Add location</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add location</DialogTitle>
          <DialogDescription>
            Fill out the information below for your new location.
          </DialogDescription>
        </DialogHeader>
        <div className="-mx-4 no-scrollbar max-h-[50vh] overflow-y-scroll px-4">
          <Form {...formProps} />
        </div>
        <DialogFooter>
          <Button
            variant="secondary"
            onClick={handleSubmit}
            disabled={isLoading || isDisabled}
          >
            {isLoading && <Spinner />}
            {isLoading ? "Adding" : "Add"} {name || "location"}
            {isLoading && "..."}
          </Button>
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface FormProps {
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  setAddress: Dispatch<SetStateAction<Address | undefined>>;
  addressInput: string;
  setAddressInput: Dispatch<SetStateAction<string>>;
  isBusinessMobile: boolean;
  setIsBusinessMobile: Dispatch<SetStateAction<boolean>>;
  hours: WeeklyHours;
  setHours: Dispatch<SetStateAction<WeeklyHours>>;
  phone: string;
  setPhone: Dispatch<SetStateAction<string>>;
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  isLoading: boolean;
}

function Form({
  name,
  setName,
  setAddress,
  addressInput,
  setAddressInput,
  isBusinessMobile,
  setIsBusinessMobile,
  hours,
  setHours,
  phone,
  setPhone,
  email,
  setEmail,
  isLoading,
}: FormProps) {
  return (
    <FieldSet>
      <FieldGroup>
        {/* Name */}
        <Field>
          <FieldLabel htmlFor="location-name">Location Name</FieldLabel>
          <Input
            id="location-name"
            autoComplete="off"
            type="text"
            placeholder="e.g., Bridgeport"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            className="disabled:bg-muted"
          />
          <FieldDescription className="text-xs">
            A name (like a <span className="font-bold">city</span>,{" "}
            <span className="font-bold">neighborhood</span>, or{" "}
            <span className="font-bold">street</span>) to differentiate your
            locations.
          </FieldDescription>
        </Field>

        {/* Address(es) */}
        <Field>
          <FieldLabel htmlFor="address">Address</FieldLabel>
          <AddressPicker
            input={addressInput}
            setInputAction={setAddressInput}
            setObjectAction={setAddress}
            disabled={isLoading || isBusinessMobile}
          />
        </Field>

        {/* Mobile Business Checkbox */}
        <Field orientation="horizontal">
          <Checkbox
            id="is-mobile-business"
            name="is-mobile-business"
            checked={isBusinessMobile}
            onCheckedChange={(checked) => {
              setIsBusinessMobile(checked === true);
              if (checked) {
                setAddress(undefined);
                setAddressInput("");
              }
            }}
            disabled={isLoading}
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
        <span className="grid grid-cols-2 gap-5">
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
              disabled={isLoading}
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
              disabled={isLoading}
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
            disabled={isLoading}
          />
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
