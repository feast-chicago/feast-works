// import { AbacProps, hasPermission } from "@/lib/auth";
// import { ComponentProps } from "react";
// import { Button } from "./button";

// type AbacButtonProps<Resource extends keyof Permissions> = AbacProps<Resource> &
//   ComponentProps<typeof Button>;

// export function AbacButton<Resource extends keyof Permissions>({
//   user,
//   resource,
//   action,
//   data,
//   ...buttonProps
// }: AbacButtonProps<Resource>) {
//   if (!hasPermission({ user, resource, action, data })) return null;
//   return <Button {...buttonProps} />;
// }
