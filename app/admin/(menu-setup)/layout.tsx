import { ReactNode } from "react";
import MenuSetupHeader from "./_components/MenuSetupHeader";

export default async function MenuSetupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5">
      <MenuSetupHeader />
      <main>{children}</main>
    </section>
  );
}
