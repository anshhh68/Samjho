import type { LucideIcon, LucideProps } from "lucide-react";

interface IconProps extends Omit<LucideProps, "ref" | "strokeWidth"> {
  icon: LucideIcon;
  /** 20 inline with text (default), 24 inside buttons. */
  size?: 20 | 24 | 32;
  /** Only when the icon stands alone. Otherwise it is hidden from screen readers. */
  label?: string;
}

/** The only way to render an icon: one stroke weight everywhere (frontend/styles/DESIGN.md §6). */
export function Icon({ icon: LucideComponent, size = 20, label, ...rest }: IconProps) {
  return (
    <LucideComponent
      size={size}
      strokeWidth={1.75}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      focusable="false"
      {...rest}
    />
  );
}
