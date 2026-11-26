import type { ReactNode } from "react";
import clsx from "clsx";

/**
 * One results section: the heading hangs in the left margin on wide screens, like a
 * newspaper side-head; the content sits in the reading column.
 */
export function Section({
  id,
  title,
  children,
  wide = false,
  className,
}: {
  id: string;
  title: string;
  children: ReactNode;
  /** Use the full width (the annotated document needs it). */
  wide?: boolean;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={clsx(
        "grid scroll-mt-6 gap-4 border-t border-rule py-10 lg:grid-cols-12 lg:gap-12",
        className,
      )}
    >
      <h2 id={`${id}-title`} className="text-h3 lg:col-span-3">
        {title}
      </h2>
      <div className={clsx("lg:col-span-9", !wide && "max-w-reading")}>{children}</div>
    </section>
  );
}
