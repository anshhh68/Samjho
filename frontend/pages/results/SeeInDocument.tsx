import { ArrowDownRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/frontend/ui/Icon";

/** "See in your document": jumps to the highlighted words this point came from. */
export function SeeInDocument({ anchor }: { anchor: string | undefined }) {
  const t = useTranslations("results");
  if (!anchor) return null;
  return (
    <a
      href={`#mark-${anchor}`}
      className="mt-1 inline-flex min-h-10 items-center gap-1 text-small print:hidden"
    >
      <Icon icon={ArrowDownRight} className="rtl:-scale-x-100" />
      {t("seeInDocument")}
    </a>
  );
}
