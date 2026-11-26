import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

export type ButtonVariant = "primary" | "secondary" | "quiet";

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 text-small font-semibold " +
  "no-underline transition-colors duration-(--duration-quick) ease-(--ease-out-soft) " +
  "disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer select-none";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover hover:text-on-accent",
  secondary:
    "border border-rule-strong bg-transparent text-ink hover:border-ink hover:bg-paper-sunk hover:text-ink",
  quiet: "px-3 text-accent underline underline-offset-4 hover:text-accent-hover",
};

/** Shared classes, so links and file-input labels can look like buttons too. */
export function buttonClasses(variant: ButtonVariant = "primary", className?: string): string {
  return clsx(base, variants[variant], className);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = "primary", className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, className)} {...rest} />;
}
