"use client";

import { createMenu } from "@/actions/menu";
import Required from "@/components/Required";
import { useResponsiveDialog } from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { Business } from "@/types/business";
import { Menu } from "@/types/menu";
import { SubmitEvent, useState, useTransition } from "react";
import { toast } from "sonner";

export default function AddMenuForm({ business }: { business: Business }) {
  const { close } = useResponsiveDialog();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim()) return setError("Enter a menu name.");
    setError(null);

    startTransition(async () => {
      const menu: Menu = {
        id: crypto.randomUUID(),
        name,
        description,
        is_active: true,
        is_online_ordering_enabled: Boolean(
          business.settings.is_online_ordering_enabled,
        ),
        sort_order: business.menus.length,
        schedule: null, // Always available by default
        locations: [], // Available at every location by default
        sections: [],
      };
      const result = await createMenu(business.id, menu);
      if (result.error) return setError(result.error);
      toast.success("Menu successfully added!");
      close();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Name */}
      <Field>
        <FieldLabel htmlFor="menu-name">
          Menu name <Required />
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
        <FieldLabel htmlFor="menu-description">Menu description</FieldLabel>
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

      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button
        type="submit"
        variant="secondary"
        disabled={isPending}
        className="self-end"
      >
        {isPending && <Spinner />} {isPending ? "Adding" : "Add"} menu
        {isPending && "..."}
      </Button>
    </form>
  );
}
