import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/**
 * The one button (P2-14). Radius rule: controls are rounded-lg, cards
 * rounded-xl, large panels rounded-2xl — the scale the copies already
 * used, now stated once. Every variant is at least 44px tall, shares the
 * same hover/active/disabled treatment, and takes colours only from the
 * existing tokens.
 */
export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-container text-on-primary hover:bg-brand-primary-hover",
  secondary:
    "border border-border-default bg-surface-card text-on-surface hover:bg-surface-subtle",
  ghost: "text-text-secondary hover:bg-surface-subtle hover:text-on-surface",
  danger: "bg-error text-on-primary hover:bg-error/90",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-3 py-1.5 text-sm",
  md: "min-h-11 px-4 py-2 text-sm",
  lg: "min-h-11 px-5 py-3",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-semibold [-webkit-tap-highlight-color:transparent] transition-[background-color,border-color,color,transform] duration-150 ease-out enabled:active:scale-96 disabled:cursor-not-allowed disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type SharedProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
};

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: SharedProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
}

/** Button-styled link. Internal hrefs go through next/link. */
export function ButtonLink({
  variant,
  size,
  className,
  href,
  children,
  ...props
}: SharedProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const classes = buttonClassName({ variant, size, className });
  if (href.startsWith("/") && !props.target) {
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={classes} {...props}>
      {children}
    </a>
  );
}
