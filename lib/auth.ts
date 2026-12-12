export const ROLE_OPTIONS = [
  {
    name: "Super Admin",
    value: "super_admin",
    description: "Platform-level access to every business.",
  },
  {
    name: "Owner",
    value: "owner",
    description: "Everything, including billing, ownership, and the team.",
  },
  {
    name: "Admin",
    value: "admin",
    description:
      "Manages menus, the site, promotions, and settings across all locations.",
  },
  {
    name: "Manager",
    value: "manager",
    description: "Runs day-to-day operations for assigned locations.",
  },
  {
    name: "Marketer",
    value: "marketer",
    description:
      "Edits menu copy, promotions, and site content for assigned locations.",
  },
  { name: "Viewer", value: "viewer", description: "View-only access." },
] as const;

export type Role = (typeof ROLE_OPTIONS)[number]["value"];
export const isRole = (value: unknown): value is Role =>
  ROLE_OPTIONS.some((r) => r.value === value);

// null = every location. Normalize empty arrays from the DB with toScope().
export type Scope = { locationIds: string[] | null };
export type PriceData = Scope & { changePercent: number };

// A user's membership in ONE business. Build it with getPermissionUser() on the server.
export type PermissionUser = {
  id: string;
  businessId: string;
  role: Role;
  locationIds: string[] | null; // null = business-wide
  constraints: { maxPriceChangePercent?: number };
};

export type Permissions = {
  menu: { dataType: Scope; action: "create" | "read" | "update" | "delete" }; // structure
  content: { dataType: Scope; action: "read" | "update" }; // name, description, photo
  price: { dataType: PriceData; action: "read" | "update" };
  availability: { dataType: Scope; action: "read" | "update" }; // "86 it"
};

type PermissionCheck<Key extends keyof Permissions> =
  | boolean
  | ((user: PermissionUser, data: Permissions[Key]["dataType"]) => boolean);

type RolesWithPermissions = {
  [R in Role]: Partial<{
    [Key in keyof Permissions]: Partial<{
      [Action in Permissions[Key]["action"]]: PermissionCheck<Key>;
    }>;
  }>;
};

// Attribute helpers
export const toScope = (locationIds: string[]): Scope => ({
  locationIds: locationIds.length ? locationIds : null,
});

export function mergeScopes(scopes: Scope[]): Scope {
  if (scopes.some((s) => s.locationIds === null)) return { locationIds: null };
  return {
    locationIds: [...new Set(scopes.flatMap((s) => s.locationIds ?? []))],
  };
}

// A resource is in scope only if ALL of its locations are the user's.
// Example: A manager of two of five locations can't edit something that also appears at the other three.
export function inScope(user: PermissionUser, { locationIds }: Scope): boolean {
  const myLocationIds = user.locationIds;
  if (myLocationIds === null) return true;
  if (locationIds === null || locationIds.length === 0) return false;
  return locationIds.every((id) => myLocationIds.includes(id));
}

export const priceChangePercent = (oldCents: number, newCents: number) =>
  oldCents === 0 ? 100 : (Math.abs(newCents - oldCents) / oldCents) * 100;

const DEFAULT_MAX_PRICE_CHANGE_PERCENT = 10;
const withinPriceLimit = (user: PermissionUser, { changePercent }: PriceData) =>
  changePercent <=
  (user.constraints.maxPriceChangePercent ?? DEFAULT_MAX_PRICE_CHANGE_PERCENT);

// The table
const ALL_ACCESS = {
  menu: { create: true, read: true, update: true, delete: true },
  content: { read: true, update: true },
  price: { read: true, update: true },
  availability: { read: true, update: true },
} as const;

const READ_ONLY = {
  menu: { read: true },
  content: { read: true },
  price: { read: true },
  availability: { read: true },
} as const;

const ROLE_PERMISSIONS: RolesWithPermissions = {
  super_admin: ALL_ACCESS,
  owner: ALL_ACCESS,
  admin: ALL_ACCESS,
  manager: {
    menu: { read: true }, // Structure is shared across locations
    content: { read: true, update: inScope },
    price: {
      read: true,
      update: (user, data) =>
        inScope(user, data) && withinPriceLimit(user, data),
    },
    availability: { read: true, update: inScope },
  },
  marketer: {
    ...READ_ONLY,
    content: { read: true, update: inScope }, // Copy and photos only
  },
  viewer: READ_ONLY,
};

// Check
export type AbacProps<Resource extends keyof Permissions> = {
  user: PermissionUser;
  resource: Resource;
  action: Permissions[Resource]["action"];
  data?: Permissions[Resource]["dataType"];
};

export function hasPermission<Resource extends keyof Permissions>({
  user,
  resource,
  action,
  data,
}: AbacProps<Resource>): boolean {
  // "?." guards a bad role at runtime, where TypeScript can't help; anything unlisted is denied
  const permission = ROLE_PERMISSIONS[user.role]?.[resource]?.[action];
  if (permission == null) return false;
  if (typeof permission === "boolean") return permission;
  return data != null && permission(user, data); // function rules need data, or deny
}
