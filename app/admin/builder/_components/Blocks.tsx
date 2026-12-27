"use client";

import { buildSocialUrl, IS_INLINE_EDITING_ALLOWED } from "@/lib/utils";
import { Theme } from "@/types/business";
import {
  Alignment,
  BaseProps,
  Button,
  Divider,
  Header,
  Image,
  PageComponent,
  Social,
  SOCIAL_PLATFORMS,
  SocialPlatform,
  Text,
} from "@/types/layout";
import { ImageOff } from "lucide-react";
import NextImage from "next/image";
import {
  CSSProperties,
  HTMLAttributeAnchorTarget,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

/**
 * Wraps any text element and makes it inline-editable on double-click.
 * A single-click selects the component, while a double-click enters edit mode.
 */
export function InlineEdit({
  value,
  onChangeAction,
  placeholder = "Click to edit...",
  as: Tag = "p",
  isEditingAllowed = false,
  className = "",
}: {
  value: string | null;
  onChangeAction?: (value: string) => void;
  placeholder?: string;
  as?: "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span";
  isEditingAllowed?: boolean;
  className?: string;
}) {
  const [editing, setEditing] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const setRef = useCallback((el: HTMLElement | null) => {
    ref.current = el;
  }, []);
  const canEdit = isEditingAllowed && !!onChangeAction;

  useEffect(() => {
    if (editing && ref.current) {
      ref.current.focus();
      // Place cursor at end
      const range = document.createRange();
      const sel = window.getSelection();
      range.selectNodeContents(ref.current);
      range.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [editing]);

  function handleBlur() {
    setEditing(false);
    if (ref.current) onChangeAction?.(ref.current.innerText.trim());
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ref.current?.blur();
    }
    if (e.key === "Escape") {
      ref.current?.blur();
    }
    // Stop dnd-kit from intercepting keyboard events while editing
    e.stopPropagation();
  }

  return (
    <Tag
      ref={setRef}
      contentEditable={editing}
      suppressContentEditableWarning
      onDoubleClick={(e) => {
        if (canEdit) {
          e.stopPropagation();
          setEditing(true);
        }
      }}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`w-full px-1 outline-none ring-1 ${!canEdit ? "ring-transparent cursor-default" : editing ? "ring-primary cursor-text" : "ring-transparent cursor-pointer"} ${!value ? "text-muted-foreground/50 italic" : ""} ${className}`}
      data-placeholder={!value && !editing ? placeholder : undefined}
    >
      {value || (editing ? "" : placeholder)}
    </Tag>
  );
}

const FLEX_CLASS: Record<Alignment, string> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
  justify: "flex-start",
};

function getBaseStyle(p: BaseProps): React.CSSProperties {
  return {
    backgroundColor: p.backgroundColor || undefined,
    border: p.border.width
      ? `${p.border.width}px ${p.border.style.toLowerCase()} ${p.border.color}`
      : undefined,
    margin: `${p.margin.top}px ${p.margin.right}px ${p.margin.bottom}px ${p.margin.left}px`,
    padding: `${p.padding.top}px ${p.padding.right}px ${p.padding.bottom}px ${p.padding.left}px`,
  };
}

/**
 * Gets color details for elements with variant styles.
 */
export function getVariantStyles(
  variant: Button["variant"],
  theme: Theme | undefined,
  colorOverride?: string,
): React.CSSProperties {
  const primary = theme?.primary_color ?? "oklch(0.205 0 0)";
  const primaryFg = theme?.primary_color_foreground ?? "oklch(0.985 0 0)";
  const secondary = theme?.secondary_color ?? "oklch(0.97 0 0)";
  const secondaryFg = theme?.secondary_color_foreground ?? "oklch(0.205 0 0)";

  switch (variant) {
    case "default":
      return { backgroundColor: primary, color: colorOverride || primaryFg };
    case "secondary":
      return {
        backgroundColor: secondary,
        color: colorOverride || secondaryFg,
      };
    case "outline":
      return {
        backgroundColor: "transparent",
        color: colorOverride || primary,
        border: `1px solid ${primary}`,
      };
    case "ghost":
      return {
        backgroundColor: "transparent",
        color: colorOverride || primary,
      };
    case "destructive":
      return { backgroundColor: "#ef4444", color: "#ffffff" };
    case "link":
      return {
        backgroundColor: "transparent",
        color: colorOverride || primary,
        textDecoration: "underline",
        padding: "0",
      };
    default:
      return { backgroundColor: primary, color: primaryFg };
  }
}

// Blocks
type BlockProps<T> = {
  props: T;
  onChangeAction?: (newProps: T) => void;
  theme?: Theme;
};

export function ButtonBlock({
  props,
  onChangeAction,
  theme,
}: BlockProps<Button>) {
  const { alignment, isFullWidth, link, size, textFormat, variant } = props;

  const alignClass =
    alignment === "center"
      ? "justify-center"
      : alignment === "right"
        ? "justify-end"
        : "justify-start";

  const sizeMap = {
    default: "h-9 px-2.5",
    "extra small": "h-6 px-2",
    small: "h-8 px-2.5",
    large: "h-10 px-2.5",
  };

  const formatClass = textFormat
    ? [
        textFormat.includes("bold") ? "font-bold" : "",
        textFormat.includes("italic") ? "italic" : "",
        textFormat.includes("underline") ? "underline" : "",
        textFormat.includes("strikethrough") ? "line-through" : "",
      ]
        .filter(Boolean)
        .join(" ")
    : "";

  const variantStyles = getVariantStyles(
    variant ?? "default",
    theme,
    // color || undefined, // For overriding text color with a color prop
  );

  const linkHref = link
    ? link.type === "site_page"
      ? `/${link.value}`
      : link.type === "external_link"
        ? (link.value ?? "#")
        : link.type === "email"
          ? `mailto:${link.value}`
          : link.type === "phone"
            ? `tel:${link.value}`
            : "#"
    : "#";

  const target: HTMLAttributeAnchorTarget =
    link?.type === "site_page" ? "_self" : "_blank";

  const buttonEl = (
    <span
      role="button"
      style={variantStyles}
      className={`
        group/button inline-flex shrink-0 items-center justify-center rounded-md bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 cursor-pointer hover:opacity-80
        ${isFullWidth ? "w-full" : "w-fit"}
        ${sizeMap[size ?? "default"]}
        ${formatClass}
      `}
    >
      <InlineEdit
        as="span"
        value={props.label}
        onChangeAction={(v) => onChangeAction?.({ ...props, label: v })}
        placeholder="Button label"
        isEditingAllowed={IS_INLINE_EDITING_ALLOWED}
        className="pointer-events-auto w-full text-center"
      />
    </span>
  );

  return (
    <section
      className={`w-full flex ${alignClass}`}
      style={{
        backgroundColor: props.backgroundColor || undefined,
        border: props.border.width
          ? `${props.border.width}px ${props.border.style.toLowerCase()} ${props.border.color}`
          : undefined,
        margin: `${props.margin.top}px ${props.margin.right}px ${props.margin.bottom}px ${props.margin.left}px`,
        padding: `${props.padding.top}px ${props.padding.right}px ${props.padding.bottom}px ${props.padding.left}px`,
      }}
    >
      {link ? (
        <a
          href={linkHref}
          target={target}
          className={isFullWidth ? "w-full" : "w-fit"}
        >
          {buttonEl}
        </a>
      ) : (
        buttonEl
      )}
    </section>
  );
}

export function DividerBlock({ props }: BlockProps<Divider>) {
  const { backgroundColor, border, color, margin, padding, style, thickness } =
    props;
  return (
    <section
      className="px-8 flex items-center gap-3"
      style={{
        backgroundColor,
        border: `${border.width}px ${border.style.toLowerCase()} ${border.color}`,
        color,
        margin: `${margin.top}px ${margin.right}px ${margin.bottom}px ${margin.left}px`,
        padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
      }}
    >
      {props.style === "ellipsis" ? (
        <div className="flex-1 flex items-center justify-center gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-full"
              style={{
                width: `${thickness}px`,
                height: `${thickness}px`,
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      ) : props.style === "blank" ? (
        <div className="flex-1 " style={{ height: `${thickness}px` }} />
      ) : (
        <div
          className="flex-1 h-px border-b"
          style={{ borderBottom: `${thickness}px ${style} ${color}` }}
        />
      )}
    </section>
  );
}

export function HeaderBlock({ props, onChangeAction }: BlockProps<Header>) {
  const {
    alignment,
    backgroundColor,
    body,
    border,
    color,
    margin,
    padding,
    textFormat,
  } = props;
  const alignClass =
    alignment === "center"
      ? "text-center items-center"
      : alignment === "right"
        ? "text-right items-end"
        : alignment === "justify"
          ? "text-justify"
          : "text-left items-start";

  const formatClass = textFormat
    ? `${textFormat.includes("bold") ? "!font-bold" : ""} ${textFormat.includes("italic") ? "!italic" : ""}`
    : "font-normal";

  const sizeMap = {
    h1: "text-5xl",
    h2: "text-4xl",
    h3: "text-3xl",
    h4: "text-2xl",
    h5: "text-xl",
    h6: "text-lg",
  };

  return (
    <section
      className={`flex flex-col gap-4 ${[alignClass, formatClass].filter((c) => c !== "").join(" ")}`}
      style={{
        backgroundColor,
        border: `${border.width}px ${border.style.toLowerCase()} ${border.color}`,
        color,
        margin: `${margin.top}px ${margin.right}px ${margin.bottom}px ${margin.left}px`,
        padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
        textDecoration: textFormat
          ? `${textFormat.includes("underline") ? "underline" : ""} ${textFormat.includes("strikethrough") ? "line-through" : ""}`
          : "none",
      }}
    >
      {body !== null && (
        <InlineEdit
          as={props.level}
          value={body}
          onChangeAction={(v) => onChangeAction?.({ ...props, body: v })}
          placeholder="Add a header here..."
          isEditingAllowed={IS_INLINE_EDITING_ALLOWED}
          className={`${sizeMap[props.level ?? "h2"]}`}
        />
      )}
    </section>
  );
}

export function ImageBlock({ props }: BlockProps<Image>) {
  const { alignment, backgroundColor, border, margin, padding } = props;

  const sizeMultiplier = 10;
  const sizePx = props.size * sizeMultiplier;

  const justifyClass =
    alignment === "center"
      ? "justify-center"
      : alignment === "right"
        ? "justify-end"
        : "justify-start";

  const linkHref = props.link
    ? props.link.type === "site_page"
      ? `/${props.link.value}`
      : props.link.type === "external_link"
        ? (props.link.value ?? "#")
        : props.link.type === "email"
          ? `mailto:${props.link.value}`
          : props.link.type === "phone"
            ? `tel:${props.link.value}`
            : undefined
    : undefined;

  const imageEl = props.imageUrl ? (
    <NextImage
      src={props.imageUrl}
      alt={props.alt}
      width={sizePx}
      height={sizePx}
      sizes={
        props.isFullWidthOnMobile
          ? `(max-width: 768px) 100vw, ${sizePx}px`
          : `${sizePx}px`
      }
      style={{ "--img-w": `${sizePx}px`, height: "auto" } as CSSProperties}
      className={
        props.isFullWidthOnMobile
          ? "w-full md:w-(--img-w)"
          : "w-(--img-w) max-w-full"
      }
    />
  ) : null;

  return (
    <section
      className={`w-full h-fit flex ${justifyClass}`}
      style={{
        backgroundColor,
        border: `${border.width}px ${border.style.toLowerCase()} ${border.color}`,
        margin: `${margin.top}px ${margin.right}px ${margin.bottom}px ${margin.left}px`,
        padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
      }}
    >
      {imageEl ? (
        <div className="flex flex-col items-center gap-2">
          {linkHref ? (
            <a
              href={linkHref}
              target={props.link?.type === "site_page" ? "_self" : "_blank"}
              rel={
                props.link?.type === "site_page"
                  ? undefined
                  : "noopener noreferrer"
              }
            >
              {imageEl}
            </a>
          ) : (
            imageEl
          )}
          {props.showCaption && props.caption && (
            <p className="text-xs text-muted-foreground">{props.caption}</p>
          )}
        </div>
      ) : (
        <div
          className="flex justify-center items-center bg-muted rounded-lg"
          style={{ width: sizePx, height: sizePx }}
        >
          <ImageOff className="size-1/2 text-muted-foreground" />
        </div>
      )}
    </section>
  );
}

export function SocialBlock({ props, theme }: BlockProps<Social>) {
  const { links, variant, display, shape, size, layout, gap, alignment } =
    props;

  // Public site skips links with no value, but the builder shows them
  const visibleLinks = links.filter(
    (l) => IS_INLINE_EDITING_ALLOWED || l.value.trim() !== "",
  );

  if (visibleLinks.length === 0) {
    return IS_INLINE_EDITING_ALLOWED ? (
      <section style={getBaseStyle(props)}>
        <p className="text-center text-sm text-muted-foreground">
          Add social media links in the settings panel
        </p>
      </section>
    ) : null;
  }

  const sizeClass = {
    default: "h-9 gap-1.5 px-2.5 text-sm", // 18
    "extra small": "h-6 gap-1 px-2 text-xs", // 14
    small: "h-8 gap-1 px-2.5 text-sm", // 16
    large: "h-10 gap-1.5 px-2.5 text-sm", // 22
  }[size];

  const roundedClass = {
    rounded: "rounded-md",
    pill: "rounded-full",
    square: "rounded-none",
  }[shape];

  const showIcon = display !== "text";
  const showText = display !== "icon";

  function getSocialVariantStyles(
    platform: SocialPlatform,
  ): React.CSSProperties {
    if (variant === "brand") {
      return {
        backgroundColor: SOCIAL_PLATFORMS[platform].brandColor,
        color: "#ffffff",
      };
    }
    return getVariantStyles(variant, theme);
  }

  return (
    <section style={getBaseStyle(props)}>
      <div
        style={{
          display: "flex",
          flexDirection: layout,
          flexWrap: layout === "row" ? "wrap" : "nowrap",
          gap,
          justifyContent:
            layout === "row" ? FLEX_CLASS[alignment] : "flex-start",
          alignItems: layout === "column" ? FLEX_CLASS[alignment] : "center",
        }}
      >
        {visibleLinks.map((link) => {
          const { Icon, label } = SOCIAL_PLATFORMS[link.platform];
          return (
            <a
              key={link.id}
              href={buildSocialUrl(link.platform, link.value) || "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              onClick={(e) => {
                if (IS_INLINE_EDITING_ALLOWED) e.preventDefault();
              }}
              style={getSocialVariantStyles(link.platform)}
              className={`inline-flex items-center gap-2 font-medium transition-opacity hover:opacity-80 ${sizeClass} ${roundedClass}`}
            >
              {showIcon && <Icon className="size-full py-1.5" />}
              {showText && <span>{label}</span>}
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function TextBlock({ props, onChangeAction }: BlockProps<Text>) {
  const {
    alignment,
    backgroundColor,
    body,
    border,
    color,
    margin,
    padding,
    textFormat,
  } = props;
  const alignClass =
    alignment === "center"
      ? "text-center items-center"
      : alignment === "right"
        ? "text-right items-end"
        : alignment === "justify"
          ? "text-justify"
          : "text-left items-start";

  const formatClass = textFormat
    ? `${textFormat.includes("bold") ? "!font-bold" : ""} ${textFormat.includes("italic") ? "!italic" : ""}`
    : "font-normal";

  return (
    <section
      className={`flex flex-col gap-4 ${[alignClass, formatClass].filter((c) => c !== "").join(" ")}`}
      style={{
        backgroundColor,
        border: `${border.width}px ${border.style.toLowerCase()} ${border.color}`,
        color,
        margin: `${margin.top}px ${margin.right}px ${margin.bottom}px ${margin.left}px`,
        padding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
        textDecoration: textFormat
          ? `${textFormat.includes("underline") ? "underline" : ""} ${textFormat.includes("strikethrough") ? "line-through" : ""}`
          : "none",
      }}
    >
      {body !== null && (
        <InlineEdit
          as="p"
          value={body}
          onChangeAction={(v) => onChangeAction?.({ ...props, body: v })}
          placeholder="Add text here..."
          isEditingAllowed={IS_INLINE_EDITING_ALLOWED}
          className="text-base"
        />
      )}
    </section>
  );
}

export function Block({
  component,
  theme,
  onChangeAction,
  fallback = null,
}: {
  component: PageComponent;
  theme?: Theme;
  onChangeAction?: (newProps: PageComponent["props"]) => void;
  fallback?: ReactNode; // shown for types with no block yet
}) {
  const shared = { theme, onChangeAction };
  switch (component.type) {
    case "button":
      return <ButtonBlock props={component.props} {...shared} />;
    case "divider":
      return <DividerBlock props={component.props} {...shared} />;
    case "header":
      return <HeaderBlock props={component.props} {...shared} />;
    case "image":
      return <ImageBlock props={component.props} {...shared} />;
    case "social":
      return <SocialBlock props={component.props} {...shared} />;
    case "text":
      return <TextBlock props={component.props} {...shared} />;
    default:
      return <>{fallback}</>;
  }
}
