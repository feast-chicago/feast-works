import { getBusiness } from "@/actions/business";
import ResponsiveDialog from "@/components/ResponsiveDialog";
import { auth } from "@clerk/nextjs/server";
import { BookOpenText, Plus } from "lucide-react";
import { redirect } from "next/navigation";
import AddMenuForm from "./_components/AddMenuForm";
import { Menu } from "@/types/menu";

export default async function MenuPage() {
  const { userId, sessionClaims } = await auth();
  if (!userId) redirect("/sign-in");

  const businessId = sessionClaims.metadata?.businesses?.[0]?.id;
  if (!businessId) return; // TODO: redirect to onboarding.

  const business = await getBusiness(businessId);
  if (!business) return; // TODO: redirect to onboarding.

  const { menus } = business;

  return (
    <div className="flex flex-col gap-10">
      <h1 className="font-secondary text-4xl">Menus</h1>
      {menus && menus.length > 0 ? (
        <>
          {menus.map((menu) => (
            <MenuCard menu={menu} key={menu.id} />
          ))}
        </>
      ) : (
        <EmptyMenu />
      )}
      <ResponsiveDialog
        title="Add menu"
        openTrigger={{
          children: (
            <>
              <Plus /> Add menu
            </>
          ),
        }}
      >
        <AddMenuForm business={business} />
      </ResponsiveDialog>
    </div>
  );
}

function MenuCard({ menu }: { menu: Menu }) {
  const { name, description, sections } = menu;
  const itemCount = sections
    .map((section) => section.items.length)
    .reduce((acc, curr) => acc + curr, 0);

  return (
    <div className="w-full p-5 flex flex-col border rounded-lg bg-card">
      <p>{name}</p>
      <p>{description}</p>
      <p>
        {itemCount === 0
          ? "No items yet"
          : `${itemCount} ${itemCount === 1 ? "item" : "items"}${sections.length > 1 ? ` | ${sections.length} ${sections.length === 1 ? "section" : "sections"}` : ""}`}
      </p>
    </div>
  );
}

function EmptyMenu() {
  return (
    <span className="w-full flex flex-col justify-center items-center gap-2 rounded-md border border-dashed border-input p-5 bg-muted text-muted-foreground">
      <BookOpenText className="size-14" />
      <p className="text-xl font-bold">No menus here... yet.</p>
      <p className="text-sm">Add a menu with the button below.</p>
    </span>
  );
}
