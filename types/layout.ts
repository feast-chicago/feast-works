import { IconType } from "react-icons";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaThreads,
  FaTiktok,
  FaXTwitter,
  FaYelp,
  FaYoutube,
} from "react-icons/fa6";
import z from "zod";
import { HexColorSchema } from "./shared";

// layout.ts: Layout-related schemas (i.e., component props and site components)

// Base props
export const AlignmentSchema = z.enum(["left", "center", "right", "justify"]);
export const BorderSchema = z.object({
  width: z.number().int(),
  color: z.string(),
  style: z.enum(["Solid", "Dashed", "Dotted"]),
});
export const HeadingLevelSchema = z.enum(["h1", "h2", "h3", "h4", "h5", "h6"]);
const LinkTypeSchema = z.enum([
  "site_page",
  "external_link",
  "email",
  "phone",
  "document",
]);
const LinkSchema = z
  .object({
    type: LinkTypeSchema,
    value: z.string().nullable(),
  })
  .nullable();
const MarginSchema = z.object({
  top: z.number(),
  bottom: z.number(),
  left: z.number(),
  right: z.number(),
});
const PaddingSchema = z.object({
  top: z.number(),
  bottom: z.number(),
  left: z.number(),
  right: z.number(),
});
const SizeSchema = z.enum(["default", "extra small", "small", "large"]);
export const TextFormatSchema = z.array(
  z.enum(["bold", "italic", "underline", "strikethrough"]),
);
const VariantSchema = z.enum([
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
]);

// Component props
const BasePropsSchema = z.object({
  alignment: AlignmentSchema,
  backgroundColor: HexColorSchema,
  border: BorderSchema,
  margin: MarginSchema,
  padding: PaddingSchema,
});
export const ButtonSchema = BasePropsSchema.extend({
  // color: HexColorSchema,
  textFormat: TextFormatSchema,
  isFullWidth: z.boolean(),
  label: z.string(),
  link: LinkSchema,
  size: SizeSchema,
  variant: VariantSchema,
});
export const DividerSchema = BasePropsSchema.extend({
  color: HexColorSchema,
  style: z.enum(["solid", "dashed", "dotted", "double", "ellipsis", "blank"]),
  thickness: z.number().int(),
});
const ImageSchema = BasePropsSchema.extend({
  alt: z.string().default(""),
  size: z.number(),
  isFullWidthOnMobile: z.boolean(),
  imageUrl: z.url().nullable(),
  link: LinkSchema,
  fit: z.enum(["cover", "contain"]),
  caption: z.string().nullable(),
  showCaption: z.boolean(),
});
// const MapSchema = BasePropsSchema.extend({
//   heading: z.string().nullable(),
//   addressIndex: z.number().int().min(0), // multi-unit: which address
//   zoom: z.number().int().min(1).max(21),
//   height: z.number().int().min(150).max(700),
//   mapType: z.enum(["default", "satellite"]),
//   showAddress: z.boolean(),
//   details: z.string().nullable(), // parking, drive-thru, etc.
//   showGoogleMapsButton: z.boolean(),
//   showAppleMapsButton: z.boolean(),
//   buttonVariant: VariantSchema,
// });
export const SocialPlatformSchema = z.enum([
  "facebook",
  "instagram",
  "tiktok",
  "x",
  "youtube",
  "yelp",
  "linkedin",
  "threads",
]);
const SocialLinkSchema = z.object({
  id: z.string(),
  platform: SocialPlatformSchema,
  value: z.string(), // Handle
});
export const SocialSchema = BasePropsSchema.extend({
  links: z.array(SocialLinkSchema),
  variant: z.enum(["brand", ...VariantSchema.options]),
  display: z.enum(["icon", "text", "icon & text"]),
  shape: z.enum(["rounded", "pill", "square"]),
  size: SizeSchema,
  layout: z.enum(["row", "column"]),
  gap: z.number().int().min(0).max(50),
});
const TextSchema = BasePropsSchema.extend({
  body: z.string(),
  color: HexColorSchema,
  textFormat: TextFormatSchema,
});
const HeaderSchema = TextSchema.extend({
  level: HeadingLevelSchema,
});

export type Alignment = z.infer<typeof AlignmentSchema>;
export type BaseProps = z.infer<typeof BasePropsSchema>;
export type Border = z.infer<typeof BorderSchema>;
export type Button = z.infer<typeof ButtonSchema>;
export type Divider = z.infer<typeof DividerSchema>;
export type Header = z.infer<typeof HeaderSchema>;
export type Image = z.infer<typeof ImageSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type LinkType = z.infer<typeof LinkTypeSchema>;
// export type Map = z.infer<typeof MapSchema>;
export type Social = z.infer<typeof SocialSchema>;
export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type SocialPlatform = z.infer<typeof SocialPlatformSchema>;
export type Spacing = z.infer<typeof MarginSchema>; // PaddingSchema could also be used.
export type Text = z.infer<typeof TextSchema>;
export type TextFormat = z.infer<typeof TextFormatSchema>;

// Default component props — used when adding a new component
type PropsFor<K extends PageComponent["type"]> = Extract<
  PageComponent,
  { type: K }
>["props"];
type ComponentPropsMap = {
  button: Button;
  divider: Divider;
  header: Header;
  image: Image;
  social: Social;
  text: Text;
};
type TypedPageComponent<
  K extends PageComponent["type"] = PageComponent["type"],
> = {
  [P in K]: {
    id: string;
    type: P;
    isVisible: boolean;
    props: ComponentPropsMap[P];
  };
}[K];

const baseProps: BaseProps = {
  alignment: "left",
  backgroundColor: "",
  border: { width: 0, color: "#000000", style: "Solid" },
  margin: { top: 0, bottom: 0, left: 0, right: 0 },
  padding: { top: 10, bottom: 10, left: 20, right: 20 },
};
const button: Button = {
  ...baseProps,
  alignment: "center",
  // color: "#ffffff",
  textFormat: [],
  isFullWidth: false,
  label: "Button",
  link: null,
  size: "default",
  variant: "default",
};
const divider: Divider = {
  ...baseProps,
  alignment: "center",
  color: "#000000",
  style: "solid",
  thickness: 1,
};
const image: Image = {
  ...baseProps,
  alignment: "center",
  alt: "Image",
  size: 20,
  isFullWidthOnMobile: false,
  imageUrl: null,
  link: null,
  fit: "contain",
  caption: null,
  showCaption: false,
};
// const map: Map = {
//   ...baseProps,
//   alignment: "center",
//   heading: "Our Location",
//   addressIndex: 0,
//   zoom: 1,
//   height: 150,
//   mapType: "default",
//   showAddress: false,
//   details: null, // parking, drive-thru, etc.
//   showGoogleMapsButton: true,
//   showAppleMapsButton: true,
//   buttonVariant: "default",
// };
const social: Social = {
  ...baseProps,
  alignment: "center",
  links: [],
  variant: "brand",
  display: "icon",
  shape: "pill",
  size: "default",
  layout: "row",
  gap: 10,
};
const text: Text = {
  ...baseProps,
  body: "Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem placerat. In id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus fringilla lacus nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel class aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.",
  color: "#000000",
  textFormat: [],
};
const header: Header = {
  ...text,
  body: "Header",
  level: "h1",
};

export const DEFAULT_PROPS: { [K in PageComponent["type"]]: PropsFor<K> } = {
  button,
  divider,
  header,
  image,
  text,
  social,
};

export function createComponent<K extends PageComponent["type"]>(
  type: K,
): TypedPageComponent<K> {
  return {
    id: `${type}-${crypto.randomUUID()}`,
    type,
    isVisible: true,
    props: structuredClone(DEFAULT_PROPS[type]) as ComponentPropsMap[K],
  };
}

// Site and page schemas
export const PAGE_KEYS = [
  "home",
  "about",
  "menu",
  "shop",
  "gallery",
  "catering",
] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

const PageComponentBaseSchema = z.object({
  id: z.string(),
  isVisible: z.boolean().default(true),
});

export const PageComponentSchema = z.discriminatedUnion("type", [
  PageComponentBaseSchema.extend({
    type: z.literal("button"),
    props: ButtonSchema,
  }),
  PageComponentBaseSchema.extend({
    type: z.literal("divider"),
    props: DividerSchema,
  }),
  PageComponentBaseSchema.extend({
    type: z.literal("header"),
    props: HeaderSchema,
  }),
  PageComponentBaseSchema.extend({
    type: z.literal("image"),
    props: ImageSchema,
  }),
  PageComponentBaseSchema.extend({
    type: z.literal("social"),
    props: SocialSchema,
  }),
  PageComponentBaseSchema.extend({
    type: z.literal("text"),
    props: TextSchema,
  }),
]);
export const PageLayoutSchema = z.array(PageComponentSchema);
export const SiteLayoutSchema = z.object({
  home: PageLayoutSchema.default([]),
  about: PageLayoutSchema.default([]),
  menu: PageLayoutSchema.default([]),
  shop: PageLayoutSchema.default([]),
  gallery: PageLayoutSchema.default([]),
  catering: PageLayoutSchema.default([]),
});
export type PageComponent = z.infer<typeof PageComponentSchema>;
export type PageLayout = z.infer<typeof PageLayoutSchema>;
export type SiteLayout = z.infer<typeof SiteLayoutSchema>;

// Social platforms
export const SOCIAL_PLATFORMS: Record<
  SocialPlatform,
  {
    label: string;
    Icon: IconType;
    brandColor: string;
    baseUrl: string;
    placeholder: string;
  }
> = {
  facebook: {
    label: "Facebook",
    Icon: FaFacebook,
    brandColor: "#1877F2",
    baseUrl: "https://facebook.com/",
    placeholder: "yourpage",
  },
  instagram: {
    label: "Instagram",
    Icon: FaInstagram,
    brandColor: "#E4405F",
    baseUrl: "https://instagram.com/",
    placeholder: "@yourhandle",
  },
  tiktok: {
    label: "TikTok",
    Icon: FaTiktok,
    brandColor: "#000000",
    baseUrl: "https://tiktok.com/@",
    placeholder: "@yourhandle",
  },
  x: {
    label: "X",
    Icon: FaXTwitter,
    brandColor: "#000000",
    baseUrl: "https://x.com/",
    placeholder: "@yourhandle",
  },
  youtube: {
    label: "YouTube",
    Icon: FaYoutube,
    brandColor: "#FF0000",
    baseUrl: "https://youtube.com/@",
    placeholder: "@yourchannel",
  },
  yelp: {
    label: "Yelp",
    Icon: FaYelp,
    brandColor: "#D32323",
    baseUrl: "https://yelp.com/biz/",
    placeholder: "business-slug or full URL",
  },
  linkedin: {
    label: "LinkedIn",
    Icon: FaLinkedin,
    brandColor: "#0A66C2",
    baseUrl: "https://linkedin.com/company/",
    placeholder: "company-name or full URL",
  },
  threads: {
    label: "Threads",
    Icon: FaThreads,
    brandColor: "#000000",
    baseUrl: "https://threads.net/@",
    placeholder: "@yourhandle or full URL",
  },
};
